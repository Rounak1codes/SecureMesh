import { EyeIcon, FlagIcon, LockSimpleIcon, MapTrifoldIcon, XIcon } from "@phosphor-icons/react";
import { useState, useEffect } from "react";
import { SyncStatusBadge } from "../../components/SyncStatusBadge";
import { EncryptedId } from "../../components/EncryptedId";
import { formatAccuracy, formatTimestamp } from "../../lib/format";
import { SEVERITY_WORD } from "../../lib/tagLabels";
import type {
  Incident,
  IncidentLocationSource,
  IntelligenceStatus,
} from "../../types/core";
import { IncidentInsightView } from "../intelligence/IncidentInsightView";
import { IncidentTimeline } from "./IncidentTimeline";
import {
  DISPUTE_LABELS,
  type Dispute,
  type DisputeReason,
} from "../../lib/localAnnotations";

/**
 * What each recorded provenance means, in words that guide a decision.
 *
 * The record keeps a coarser vocabulary than the device layer reports, so these
 * three are the whole set. `UNKNOWN` covers a coordinate typed by hand, one the
 * platform would not attribute, an IP-derived guess, and an incident written
 * before provenance was recorded — all cases where the honest answer is that
 * the position is not attested.
 */
const SOURCE_LABEL: Record<IncidentLocationSource, string> = {
  GNSS: "Satellite (GNSS)",
  WIRELESS: "Wi-Fi / cellular estimate",
  UNKNOWN: "Not attested",
};

/**
 * Whether a source could have been obtained with no network reachable.
 *
 * Only satellite positioning qualifies. Stated here in the same terms the core
 * uses, because describing a Wi-Fi estimate as offline capability would be a
 * claim this project cannot support.
 */
const SOURCE_NOTE: Record<IncidentLocationSource, string> = {
  GNSS: "Obtained from satellites; needs no network.",
  WIRELESS:
    "Derived from nearby networks. The lookup itself is not offline, and precision is typically tens to hundreds of metres.",
  UNKNOWN:
    "Provenance was not recorded. Treat the coordinates as unverified.",
};

interface IncidentDetailsDialogProps {
  incident: Incident;
  onClose: () => void;
  onLocateOnMap?: (incident: Incident) => void;
  /** This node's own dispute against the report, if one was raised. */
  dispute?: Dispute | null;
  onFlag?: (incidentId: string, reason: DisputeReason, note?: string) => void;
  onClearFlag?: (incidentId: string) => void;
  /** Local model status, for the optional model analysis. */
  intelligence?: IntelligenceStatus | null;
  /** Opens another incident, for following a related report. */
  onOpenIncident?: (incidentId: string) => void;
  /** This node's ID, so its own timeline entries read "This node". */
  ownNodeId?: string | null;
  /** Node ID to name, for timeline entries written by peers. */
  nodeNames?: ReadonlyMap<string, string>;
}

/**
 * The full record for one incident, including everything known about where its
 * coordinates came from.
 *
 * This view exists because the table cannot show provenance without becoming
 * unreadable, and provenance is the difference between a coordinate someone can
 * act on and one they cannot.
 */
export function IncidentDetailsDialog({
  incident,
  onClose,
  onLocateOnMap,
  dispute,
  onFlag,
  onClearFlag,
  intelligence = null,
  onOpenIncident,
  ownNodeId = null,
  nodeNames,
}: IncidentDetailsDialogProps) {
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagReason, setFlagReason] = useState<DisputeReason>("INCORRECT");
  const [flagNote, setFlagNote] = useState("");
  const [showPlainIds, setShowPlainIds] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const located = incident.latitude !== null && incident.longitude !== null;

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="incident-details-title"
      >
        <header className="dialog__header">
          <h2 className="dialog__title" id="incident-details-title">
            Incident detail
          </h2>
          <div className="dialog__header-actions">
            <button
              type="button"
              className={`dialog__visibility-pill ${
                showPlainIds
                  ? "dialog__visibility-pill--visible"
                  : "dialog__visibility-pill--encrypted"
              }`}
              onClick={() => setShowPlainIds(!showPlainIds)}
              data-tip={
                showPlainIds
                  ? "Mask IDs for security (Encrypt)"
                  : "Reveal plain Incident & Node IDs (Decrypt)"
              }
              aria-label={showPlainIds ? "Mask IDs" : "Make IDs visible"}
            >
              {showPlainIds ? (
                <>
                  <EyeIcon size={14} aria-hidden="true" />
                  <span>IDs Visible</span>
                </>
              ) : (
                <>
                  <LockSimpleIcon size={14} aria-hidden="true" />
                  <span>Decrypt IDs</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="dialog__close-btn"
              onClick={onClose}
              aria-label="Close dialog"
              data-tip="Close (Esc)"
            >
              <XIcon size={15} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="dialog__body">
          {/* The record itself, as its tag: what was reported, and how serious. */}
          <div className={`detail-tag tag--${incident.severity.toLowerCase()}`}>
            <p className="detail-tag__text">{incident.description}</p>
            <span className="detail-tag__stub">
              <span className="visually-hidden">Severity: </span>
              <span>{SEVERITY_WORD[incident.severity]}</span>
            </span>
          </div>

          <dl className="detail-list detail-list--facts">
            <div>
              <dt>Recorded at</dt>
              <dd>{formatTimestamp(incident.createdAt)}</dd>
            </div>
            <div>
              <dt>Sync</dt>
              <dd>
                <SyncStatusBadge status={incident.syncStatus} />
              </dd>
            </div>
            <div className="detail-list__wide">
              <dt>Incident ID</dt>
              <dd className="mono">
                <EncryptedId
                  id={incident.id}
                  full
                  showCopy
                  visible={showPlainIds ? true : undefined}
                />
              </dd>
            </div>
            <div className="detail-list__wide">
              <dt>Recorded by</dt>
              <dd className="mono">
                <EncryptedId
                  id={incident.createdBy}
                  type="node"
                  full
                  showCopy
                  visible={showPlainIds ? true : undefined}
                />
              </dd>
            </div>
          </dl>

          <IncidentTimeline incident={incident} ownNodeId={ownNodeId} nodeNames={nodeNames} />

          <div className="location-capture">
            <div className="location-capture__header">
              <span className="field__label">Location</span>
              {located && (
                <span className="location-capture__badge">
                  {SOURCE_LABEL[incident.locationSource]}
                </span>
              )}
            </div>

            {!located ? (
              <div className="location-capture__state">
                <span className="location-capture__dot" />
                <span className="location-capture__detail">
                  No location was recorded for this incident.
                </span>
              </div>
            ) : (
              <>
                <dl className="location-capture__fix">
                  <div>
                    <dt>Latitude</dt>
                    <dd className="mono">{incident.latitude?.toFixed(6)}</dd>
                  </div>
                  <div>
                    <dt>Longitude</dt>
                    <dd className="mono">{incident.longitude?.toFixed(6)}</dd>
                  </div>
                  <div>
                    <dt>Accuracy</dt>
                    <dd className="mono">
                      {formatAccuracy(incident.accuracyMeters)}
                    </dd>
                  </div>
                  <div>
                    <dt>Source</dt>
                    <dd>{SOURCE_LABEL[incident.locationSource]}</dd>
                  </div>
                  <div>
                    <dt>Captured</dt>
                    <dd>
                      {incident.locationCapturedAt === null
                        ? "not recorded"
                        : formatTimestamp(incident.locationCapturedAt)}
                    </dd>
                  </div>
                </dl>
                <span className="field__hint">
                  {SOURCE_NOTE[incident.locationSource]}
                </span>

                {onLocateOnMap && (
                  <div style={{ marginTop: "14px", display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="button button--primary button--compact"
                      onClick={() => {
                        onClose();
                        onLocateOnMap(incident);
                      }}
                      data-tip="Locate this incident on the live map"
                    >
                      <MapTrifoldIcon size={15} aria-hidden="true" />
                      <span>Show on map</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <IncidentInsightView
            incident={incident}
            status={intelligence}
            onOpenIncident={onOpenIncident}
          />

          {onFlag && (
            <div
              style={{
                marginTop: "20px",
                paddingTop: "16px",
                borderTop: "1px solid var(--border-subtle)",
              }}
            >
              {dispute ? (
                <div
                  style={{
                    padding: "10px 14px",
                    background: "var(--warning-bg, var(--danger-bg))",
                    border: "1px solid var(--warning-border, var(--danger-border))",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "var(--warning-fg, var(--danger-fg))",
                      }}
                    >
                      Flagged on this node: {DISPUTE_LABELS[dispute.reason]}
                    </span>
                    {onClearFlag && (
                      <button
                        type="button"
                        className="button button--secondary button--compact"
                        onClick={() => onClearFlag(incident.id)}
                      >
                        Remove flag
                      </button>
                    )}
                  </div>
                  {dispute.note && (
                    <p
                      style={{
                        fontSize: "12px",
                        marginTop: "6px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {dispute.note}
                    </p>
                  )}
                  <p
                    style={{
                      fontSize: "11px",
                      marginTop: "6px",
                      color: "var(--text-tertiary, var(--text-secondary))",
                    }}
                  >
                    Local assessment only. The report itself is unaltered and is
                    still held and shared as recorded.
                  </p>
                </div>
              ) : !flagOpen ? (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="button button--danger-ghost button--compact"
                    onClick={() => setFlagOpen(true)}
                    data-tip="Mark this report as inaccurate on this node"
                  >
                    <FlagIcon size={14} aria-hidden="true" />
                    <span>Flag as inaccurate</span>
                  </button>
                </div>
              ) : (
                <div>
                  <div className="field">
                    <label htmlFor="flag-reason" className="field__label">
                      Reason
                    </label>
                    <select
                      id="flag-reason"
                      className="input"
                      value={flagReason}
                      onChange={(e) =>
                        setFlagReason(e.target.value as DisputeReason)
                      }
                    >
                      {(
                        Object.keys(DISPUTE_LABELS) as DisputeReason[]
                      ).map((reason) => (
                        <option key={reason} value={reason}>
                          {DISPUTE_LABELS[reason]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="flag-note" className="field__label">
                      Note <span style={{ fontWeight: 400 }}>(optional)</span>
                    </label>
                    <textarea
                      id="flag-note"
                      className="input"
                      rows={2}
                      value={flagNote}
                      maxLength={280}
                      placeholder="What is wrong with this report?"
                      onChange={(e) => setFlagNote(e.target.value)}
                    />
                  </div>

                  <p
                    style={{
                      fontSize: "11px",
                      color: "var(--text-secondary)",
                      lineHeight: 1.4,
                      marginBottom: "12px",
                    }}
                  >
                    The report is kept and continues to sync as recorded. This
                    flag is your node's own assessment and stays on this device.
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "8px",
                    }}
                  >
                    <button
                      type="button"
                      className="button button--secondary button--compact"
                      onClick={() => {
                        setFlagOpen(false);
                        setFlagNote("");
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="button button--primary button--compact"
                      onClick={() => {
                        onFlag(incident.id, flagReason, flagNote);
                        setFlagOpen(false);
                        setFlagNote("");
                      }}
                    >
                      Save flag
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
