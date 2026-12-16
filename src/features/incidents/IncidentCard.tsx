import { MapPinIcon, MapTrifoldIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { IndexStateBadge } from "../../components/IndexStateBadge";
import { SeverityBadge } from "../../components/SeverityBadge";
import { SyncStatusBadge } from "../../components/SyncStatusBadge";
import { EncryptedId } from "../../components/EncryptedId";
import { formatAccuracy, formatLocation, formatRelative, shortenId } from "../../lib/format";
import type { Incident, IndexState } from "../../types/core";
import { DISPUTE_LABELS, type Dispute } from "../../lib/localAnnotations";

interface IncidentCardProps {
  incident: Incident;
  indexState?: IndexState;
  isSelected?: boolean;
  /** This node's own dispute against the report, if one was raised. */
  dispute?: Dispute | null;
  onSelect: (incident: Incident) => void;
  onLocateOnMap?: (incident: Incident) => void;
}

/**
 * Transit/PNR-inspired incident card modeled after ixigo's booking & status cards.
 * High contrast, clean route/coordinate pills, distinct status tags, and live map redirect.
 */
export function IncidentCard({
  incident,
  indexState,
  isSelected = false,
  dispute,
  onSelect,
  onLocateOnMap,
}: IncidentCardProps) {
  const hasCoords = incident.latitude !== null && incident.longitude !== null;
  const cardRef = useRef<HTMLElement>(null);

  // Smoothly scroll into view if highlighted/selected from map or elsewhere
  useEffect(() => {
    if (isSelected && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isSelected]);

  return (
    <article
      ref={cardRef}
      className={`ixigo-transit-card${isSelected ? " ixigo-transit-card--selected" : ""}`}
      tabIndex={0}
      role="button"
      onClick={() => onSelect(incident)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(incident);
        }
      }}
      aria-label={`Incident ${shortenId(incident.id, 8, 4)}: ${incident.description}`}
    >
      {/* Top Status Strip */}
      <div className="ixigo-transit-card__top">
        <div className="ixigo-transit-card__id-badge">
          <span className="ixigo-transit-card__hash">#</span>
          <EncryptedId id={incident.id} lead={6} tail={4} />
        </div>

        <SeverityBadge severity={incident.severity} />

        {isSelected && (
          <span className="ixigo-transit-card__focus-badge">
            <span className="ixigo-transit-card__focus-dot" />
            Selected on Map
          </span>
        )}

        <div className="ixigo-transit-card__sync-wrapper">
          <SyncStatusBadge status={incident.syncStatus} />
          {dispute && (
            <span
              className="badge"
              title={dispute.note ?? DISPUTE_LABELS[dispute.reason]}
              style={{
                background: "var(--warning-bg, var(--danger-bg))",
                color: "var(--warning-fg, var(--danger-fg))",
                border: "1px solid var(--warning-border, var(--danger-border))",
              }}
            >
              Flagged · {DISPUTE_LABELS[dispute.reason]}
            </span>
          )}
          <time className="ixigo-transit-card__time" dateTime={incident.createdAt}>
            {formatRelative(incident.createdAt)}
          </time>
        </div>
      </div>

      {/* Main Headline */}
      <h3 className="ixigo-transit-card__title">{incident.description}</h3>

      {/* Transit / Coordinate Route Strip */}
      <div className="ixigo-transit-card__waypoint-strip">
        <div className="ixigo-transit-card__pin-icon" aria-hidden="true">
          <MapPinIcon size={15} weight="duotone" aria-hidden="true" />
        </div>

        {hasCoords ? (
          <div className="ixigo-transit-card__location-info">
            <span className="ixigo-transit-card__coords">
              {formatLocation(incident.latitude, incident.longitude)}
            </span>
            {incident.accuracyMeters !== null && (
              <span className="ixigo-transit-card__accuracy">
                {formatAccuracy(incident.accuracyMeters)}
              </span>
            )}
          </div>
        ) : (
          <span className="ixigo-transit-card__no-location">
            Position not pinned (offline entry)
          </span>
        )}

        {indexState && (
          <div className="ixigo-transit-card__ai-tag">
            <IndexStateBadge state={indexState} />
          </div>
        )}
      </div>

      {/* Footer CTA & Direct Live Map Button */}
      <div className="ixigo-transit-card__footer">
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span className="ixigo-transit-card__cta-text">View Full Details</span>
          <span className="ixigo-transit-card__cta-arrow" aria-hidden="true">
            →
          </span>
        </div>

        {hasCoords && onLocateOnMap && (
          <button
            type="button"
            className="ixigo-transit-card__map-btn"
            title="Redirect and locate this incident on the Live Tactical Map"
            onClick={(e) => {
              e.stopPropagation();
              onLocateOnMap(incident);
            }}
          >
            <MapTrifoldIcon size={14} aria-hidden="true" />
            <span>Live Map</span>
          </button>
        )}
      </div>
    </article>
  );
}
