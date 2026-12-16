import { useCallback, useEffect, useState, type FormEvent } from "react";
import { addObservation, CoreError, getObservations } from "../../lib/ipc";
import { formatRelative, formatTimestamp, shortenId } from "../../lib/format";
import { notify } from "../../lib/toast";
import type { Incident, Observation } from "../../types/core";

/** Same limit the core enforces on a description and on an observation. */
const MAX_NOTE_CHARS = 2000;

/** Peers append observations too; this picks them up while the record is open. */
const REFRESH_MS = 4000;

interface IncidentTimelineProps {
  incident: Incident;
  /** This node's ID, so its own entries read "This node". */
  ownNodeId?: string | null;
  /** Node ID to name, for entries written by peers. */
  nodeNames?: ReadonlyMap<string, string>;
}

/**
 * The incident as it developed: the original report, then every observation
 * appended to it, from this node or any peer.
 *
 * Records are never edited. An update is a new, signed observation that merges
 * by union, so two nodes writing while partitioned cannot lose each other's work.
 */
export function IncidentTimeline({ incident, ownNodeId, nodeNames }: IncidentTimelineProps) {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await getObservations(incident.id);
      setObservations(next);
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "Updates could not be loaded.");
    } finally {
      setLoaded(true);
    }
  }, [incident.id]);

  useEffect(() => {
    setObservations([]);
    setLoaded(false);
    setNote("");
    setError(null);
    void load();
    const timer = window.setInterval(() => void load(), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      await addObservation(incident.id, trimmed);
      setNote("");
      notify("Update added to the timeline");
      await load();
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "The update could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  function authorName(nodeId: string): string {
    if (ownNodeId && nodeId === ownNodeId) return "This node";
    return nodeNames?.get(nodeId) ?? shortenId(nodeId, 6, 4);
  }

  const ordered = [...observations].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const remaining = MAX_NOTE_CHARS - note.trim().length;

  return (
    <section className="timeline" aria-labelledby={`timeline-${incident.id}`}>
      <header className="timeline__head">
        <h3 id={`timeline-${incident.id}`}>Timeline</h3>
        <span>
          {loaded
            ? `${ordered.length} update${ordered.length === 1 ? "" : "s"}`
            : "Loading…"}
        </span>
      </header>

      <ol className="timeline__list">
        <li className="timeline__entry timeline__entry--origin">
          <div className="timeline__when">
            <time dateTime={incident.createdAt} data-tip={formatTimestamp(incident.createdAt)}>
              {formatRelative(incident.createdAt)}
            </time>
            <span>{authorName(incident.createdBy)}</span>
          </div>
          <p className="timeline__note">
            <strong>Reported.</strong> {incident.description}
          </p>
        </li>
        {ordered.map((observation) => (
          <li key={observation.id} className="timeline__entry">
            <div className="timeline__when">
              <time dateTime={observation.createdAt} data-tip={formatTimestamp(observation.createdAt)}>
                {formatRelative(observation.createdAt)}
              </time>
              <span>{authorName(observation.authorNode)}</span>
            </div>
            <p className="timeline__note">{observation.note}</p>
          </li>
        ))}
      </ol>

      <form className="timeline__form" onSubmit={(event) => void handleSubmit(event)}>
        <label className="field__label" htmlFor={`observation-${incident.id}`}>
          Add an update
        </label>
        <textarea
          id={`observation-${incident.id}`}
          className="textarea timeline__input"
          value={note}
          maxLength={MAX_NOTE_CHARS}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What changed? For example: road cleared, two more people found."
          rows={2}
        />
        <div className="timeline__form-row">
          <span className="field__hint">
            Signed by this node and shared with trusted peers. It cannot be edited later.
            {remaining < 200 && ` ${remaining} characters left.`}
          </span>
          <button
            type="submit"
            className="button button--primary button--compact"
            disabled={saving || note.trim().length === 0}
          >
            {saving ? "Adding…" : "Add update"}
          </button>
        </div>
        {error && <p className="field__error" role="alert">{error}</p>}
      </form>
    </section>
  );
}
