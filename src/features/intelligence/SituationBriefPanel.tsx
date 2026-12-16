import { ArrowClockwiseIcon, SparkleIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import { CoreError, getSituationBrief } from "../../lib/ipc";
import { formatRelative } from "../../lib/format";
import { SEVERITY_WORD, enumWords } from "../../lib/tagLabels";
import type { Severity, SituationBrief } from "../../types/core";

const SEVERITY_ORDER: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

/** Priorities shown in the column; the rest are in the incident feed. */
const PRIORITIES_SHOWN = 3;

interface SituationBriefPanelProps {
  /**
   * Changes whenever the stored incidents change. The brief is recomputed then,
   * not on every poll: the figures only move when the records do.
   */
  incidentsKey: string;
  /** Whether the local model can be asked for a written summary. */
  modelReady: boolean;
  /** Brings an incident up on the map. */
  onSelectIncident: (incidentId: string) => void;
}

/**
 * What the stored reports add up to, computed on this device.
 *
 * The figures come from the core's rule layer and are always available. The
 * written summary is optional: it needs the local model, and the core withholds
 * it when it cannot be supported by the figures, saying why.
 */
export function SituationBriefPanel({
  incidentsKey,
  modelReady,
  onSelectIncident,
}: SituationBriefPanelProps) {
  const [brief, setBrief] = useState<SituationBrief | null>(null);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [writtenAt, setWrittenAt] = useState<string | null>(null);

  const load = useCallback(async (summarise: boolean) => {
    setError(null);
    if (summarise) setWriting(true);
    try {
      const next = await getSituationBrief(summarise);
      setBrief(next);
      if (summarise) setWrittenAt(new Date().toISOString());
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "The situation brief could not be computed.");
    } finally {
      setLoading(false);
      if (summarise) setWriting(false);
    }
  }, []);

  // Recompute the figures when the records change. A written summary describes
  // the records it was written from, so it is dropped rather than left stale.
  useEffect(() => {
    setWrittenAt(null);
    void load(false);
  }, [incidentsKey, load]);

  if (loading && !brief) {
    return (
      <div className="brief" aria-busy="true">
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--card" />
      </div>
    );
  }

  if (!brief) {
    return (
      <div className="brief">
        <p className="brief__note">{error ?? "No brief yet."}</p>
        <button type="button" className="button button--secondary button--compact" onClick={() => void load(false)}>
          Try again
        </button>
      </div>
    );
  }

  if (brief.incidentsConsidered === 0) {
    return (
      <div className="brief">
        <p className="brief__note">
          No reports to summarise yet. The brief fills in as incidents are recorded.
        </p>
      </div>
    );
  }

  const severityTotal = brief.derivedSeverity.reduce((sum, item) => sum + item.count, 0);
  const severityCount = (level: Severity) =>
    brief.derivedSeverity.find((item) => item.level === level)?.count ?? 0;

  const people = brief.people;
  const peopleFigures = [
    { label: "Trapped", value: people.trapped },
    { label: "Injured", value: people.injured },
    { label: "Missing", value: people.missing },
    { label: "Deceased", value: people.deceased },
  ];
  const approx = people.approximate ? "≈" : "";

  const topCategories = [...brief.categories]
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return (
    <div className="brief">
      <p className="brief__meta">
        {brief.incidentsConsidered} report{brief.incidentsConsidered === 1 ? "" : "s"} · computed on
        this device in {formatDuration(brief.elapsedMs)}
      </p>

      {/* Derived severity, as the share of reports at each level. */}
      {severityTotal > 0 && (
        <section className="brief__block" aria-label="Severity across reports">
          <div className="brief__bar" role="img" aria-label={SEVERITY_ORDER.map((level) => `${severityCount(level)} ${SEVERITY_WORD[level]}`).join(", ")}>
            {SEVERITY_ORDER.map((level) =>
              severityCount(level) > 0 ? (
                <span
                  key={level}
                  className={`brief__bar-seg tag--${level.toLowerCase()}`}
                  style={{ flexGrow: severityCount(level) }}
                />
              ) : null,
            )}
          </div>
          <ul className="brief__legend">
            {SEVERITY_ORDER.map((level) => (
              <li key={level} className={`tag--${level.toLowerCase()}`}>
                <strong>{severityCount(level)}</strong> {SEVERITY_WORD[level]}
              </li>
            ))}
          </ul>
        </section>
      )}

      {people.reportsWithPeople > 0 && (
        <section className="brief__block">
          <h3 className="brief__label">
            People mentioned in {people.reportsWithPeople} report{people.reportsWithPeople === 1 ? "" : "s"}
          </h3>
          <div className="brief__people">
            {peopleFigures.map((figure) => (
              <div key={figure.label}>
                <strong>
                  {figure.value > 0 ? approx : ""}
                  {figure.value}
                </strong>
                <span>{figure.label}</span>
              </div>
            ))}
          </div>
          {people.approximate && <p className="brief__fine">≈ some reports give no exact number.</p>}
        </section>
      )}

      {brief.priorities.length > 0 && (
        <section className="brief__block">
          <h3 className="brief__label">Highest priority</h3>
          <ol className="brief__priorities">
            {brief.priorities.slice(0, PRIORITIES_SHOWN).map((priority) => (
              <li key={priority.incidentId}>
                <button
                  type="button"
                  className={`brief__priority tag--${priority.derivedSeverity.toLowerCase()}`}
                  onClick={() => onSelectIncident(priority.incidentId)}
                  data-tip="Show on map"
                >
                  <span className="brief__priority-text">{priority.excerpt}</span>
                  <span className="brief__priority-meta">
                    {enumWords(priority.category)} · {priority.reason} · {formatRelative(priority.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {(topCategories.length > 0 || brief.blockedRoutes.length > 0 || brief.duplicateGroups.length > 0) && (
        <section className="brief__block brief__facts">
          {topCategories.length > 0 && (
            <p>
              <span className="brief__label">Most reported</span>
              {topCategories.map((item) => `${enumWords(item.category)} (${item.count})`).join(", ")}
            </p>
          )}
          {brief.blockedRoutes.length > 0 && (
            <p>
              <span className="brief__label">Blocked routes</span>
              {brief.blockedRoutes.join(", ")}
            </p>
          )}
          {brief.duplicateGroups.length > 0 && (
            <p>
              <span className="brief__label">Possible duplicates</span>
              {brief.duplicateGroups.length} group{brief.duplicateGroups.length === 1 ? "" : "s"} of
              reports read as the same event
            </p>
          )}
        </section>
      )}

      {/* The written summary: asked for, never automatic, never stale. */}
      <section className="brief__block brief__summary">
        {brief.summary ? (
          <>
            <p className="brief__summary-text">{brief.summary}</p>
            <p className="brief__fine">
              Written by {brief.summaryModel ?? "the local model"} on this device
              {brief.summarySupport !== null && ` · ${Math.round(brief.summarySupport * 100)}% of its words are in the records`}
              {writtenAt && ` · ${formatRelative(writtenAt)}`}
            </p>
          </>
        ) : (
          brief.summaryNote && <p className="brief__fine">{brief.summaryNote}</p>
        )}
        <div className="brief__actions">
          <button
            type="button"
            className="button button--secondary button--compact"
            onClick={() => void load(true)}
            disabled={!modelReady || writing}
            data-tip={modelReady ? "Ask the local model to summarise these figures" : "The local model is not ready"}
          >
            <SparkleIcon size={15} aria-hidden="true" />
            {writing ? "Writing…" : brief.summary ? "Rewrite summary" : "Write summary"}
          </button>
          <button
            type="button"
            className="button button--ghost button--compact"
            onClick={() => void load(false)}
            disabled={writing}
            aria-label="Recompute the brief"
            data-tip="Recompute the brief"
          >
            <ArrowClockwiseIcon size={15} aria-hidden="true" />
          </button>
        </div>
        {writing && (
          <p className="brief__fine" role="status">
            The local model is writing. This can take up to a minute.
          </p>
        )}
        {error && <p className="brief__error" role="alert">{error}</p>}
      </section>
    </div>
  );
}

/** Milliseconds as read aloud: "12 ms", "34 s". */
function formatDuration(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${Math.round(ms / 1000)} s`;
}
