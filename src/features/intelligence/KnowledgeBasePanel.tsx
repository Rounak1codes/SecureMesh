import { useCallback, useEffect, useState } from "react";
import { Panel } from "../../components/Panel";
import {
  CoreError,
  getKnowledgeSummary,
  getKnowledgeDocuments,
  installOperationalKnowledge,
  indexIntelligence,
} from "../../lib/ipc";
import type {
  IntelligenceStatus,
  KnowledgeBaseSummary,
  KnowledgeDocument,
} from "../../types/core";

interface KnowledgeBasePanelProps {
  status: IntelligenceStatus | null;
  /** Lets the dashboard re-read counts that indexing has since changed. */
  onChanged: () => void;
}

/**
 * What this node can answer from.
 *
 * Two kinds of knowledge, counted separately because they are not the same
 * thing: operational documents are stable field guidance provisioned onto the
 * device, and incidents are dynamic reports that arrive as events. Retrieval
 * searches both, and an answer may cite both.
 */
export function KnowledgeBasePanel({ status, onChanged }: KnowledgeBasePanelProps) {
  const [summary, setSummary] = useState<KnowledgeBaseSummary | null>(null);
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const docSources = [...new Set(docs.map((doc) => sourceLabel(doc.sourceType)))];
  const [installing, setInstalling] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [sum, documents] = await Promise.all([
        getKnowledgeSummary(),
        getKnowledgeDocuments().catch(() => []),
      ]);
      setSummary(sum);
      setDocs(documents);
    } catch {
      setSummary(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, status?.chunksIndexed, status?.vectorsStored]);

  async function install() {
    setInstalling(true);
    setError(null);
    setMessage(null);
    try {
      const report = await installOperationalKnowledge();
      setMessage(
        report.documentsInstalled === 0
          ? `Already installed — ${report.documentsAlreadyPresent} documents present, nothing added.`
          : `Installed ${report.documentsInstalled} document${
              report.documentsInstalled === 1 ? "" : "s"
            } · ${report.chunksCreated} chunks. Embedding runs in the background.`,
      );
      await refresh();
      onChanged();
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "The knowledge pack could not be installed.");
    } finally {
      setInstalling(false);
    }
  }

  async function handleTriggerIndex() {
    setIndexing(true);
    setError(null);
    setMessage(null);
    try {
      const report = await indexIntelligence();
      setMessage(
        `Index reconciliation complete: ${report.chunksEmbedded} chunks and ${report.incidentsEmbedded} incidents newly embedded (${report.failures} failures).`,
      );
      await refresh();
      onChanged();
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "Failed to re-index knowledge.");
    } finally {
      setIndexing(false);
    }
  }

  if (!summary) {
    return (
      <Panel title="Knowledge base and protocols">
        <div className="key-value" aria-busy="true">
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line" />
        </div>
      </Panel>
    );
  }

  const modelReady = status?.state === "READY";
  const indexingBehind = summary.liveIncidentsTotal > summary.liveIncidentsIndexed;

  return (
    <Panel
      title="Knowledge base and field protocols"
      subtitle="Air-gapped documents & vector retrieval corpus"
    >
      <div className="intel-card">
        {/* Knowledge corpus metrics */}
        <div className="intel-metric-grid">
          <div className="intel-metric-box">
            <span className="intel-metric-box__val">
              {summary.operationalDocuments} / {summary.packDocumentsAvailable}
            </span>
            <span className="intel-metric-box__lbl">Manuals</span>
          </div>

          <div className="intel-metric-box">
            <span className="intel-metric-box__val">
              {summary.liveIncidentsIndexed} / {summary.liveIncidentsTotal}
            </span>
            <span className="intel-metric-box__lbl">
              {indexingBehind ? "Indexed (syncing…)" : "Indexed reports"}
            </span>
          </div>

          <div className="intel-metric-box">
            <span className="intel-metric-box__val">{summary.chunks}</span>
            <span className="intel-metric-box__lbl">Passage chunks</span>
          </div>

          <div className="intel-metric-box">
            <span className="intel-metric-box__val">{summary.vectors}</span>
            <span className="intel-metric-box__lbl">Vectors</span>
          </div>
        </div>

        {/* Installed Documents Listing */}
        {docs.length > 0 && (
          <div>
            <h4 className="intel-subhead">
              Installed manuals <span>{docs.length}</span>
            </h4>
            {/* Every installed manual is embedded on install, so the state is said
                once here rather than repeated on each row. */}
            <p className="intel-doc-summary">
              {docSources.length === 1 ? `${docSources[0]} · ` : ""}All embedded for search
            </p>
            <ul className="intel-doc-index">
              {docs.map((doc) => (
                <li key={doc.id} className="intel-doc-row">
                  <span className="intel-doc-row__title" data-tip={doc.title}>{doc.title}</span>
                  {docSources.length > 1 && (
                    <span className="intel-doc-row__source">{sourceLabel(doc.sourceType)}</span>
                  )}
                  <span className="intel-doc-row__chunks">
                    {doc.chunkCount} chunk{doc.chunkCount === 1 ? "" : "s"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Controls */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
          <button
            type="button"
            className="button button--secondary button--compact"
            onClick={() => void install()}
            disabled={installing || !modelReady}
          >
            {installing
              ? "Installing…"
              : summary.packInstalled
                ? "Reinstall field protocols"
                : "Install field protocols"}
          </button>

          <button
            type="button"
            className="button button--secondary button--compact"
            onClick={() => void handleTriggerIndex()}
            disabled={indexing || !modelReady}
            data-tip="Force immediate embedding pass on any pending incident reports or chunks"
          >
            {indexing ? "Indexing…" : "Run vector indexer"}
          </button>
        </div>

        {message && <p className="intelligence-detail" style={{ color: "var(--accent)" }}>{message}</p>}
        {error && (
          <div className="alert" role="alert">
            <div className="alert__body">{error}</div>
          </div>
        )}

        {!modelReady && (
          <p className="intelligence-detail">
            Installing operational manuals requires the local embedding engine to be loaded so chunks can be indexed immediately.
          </p>
        )}

        <p className="intelligence-detail intelligence-detail--reassurance">
          Operational field documents are compiled directly into this binary. Adding or indexing them copies text strictly on this local device without external requests.
        </p>
      </div>
    </Panel>
  );
}

/** A source type as words: OPERATIONAL_KNOWLEDGE reads "Operational knowledge". */
function sourceLabel(sourceType: string): string {
  const words = sourceType.replace(/_/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
