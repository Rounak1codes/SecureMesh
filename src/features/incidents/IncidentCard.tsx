import { ArrowRightIcon, MapPinIcon, MapTrifoldIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { IndexStateBadge } from "../../components/IndexStateBadge";
import { SyncStatusBadge } from "../../components/SyncStatusBadge";
import { EncryptedId } from "../../components/EncryptedId";
import { formatAccuracy, formatLocation, formatRelative, shortenId } from "../../lib/format";
import { SEVERITY_WORD } from "../../lib/tagLabels";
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
 * One incident as a triage tag: the record on the white body, its severity on
 * the perforated stub.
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

  // Scroll into view when it was selected from the map or elsewhere.
  useEffect(() => {
    if (isSelected && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isSelected]);

  return (
    <article
      ref={cardRef}
      className={`tag tag-card tag--${incident.severity.toLowerCase()}${isSelected ? " tag--selected" : ""}`}
      tabIndex={0}
      role="button"
      onClick={() => onSelect(incident)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(incident);
        }
      }}
      aria-label={`${SEVERITY_WORD[incident.severity]} incident ${shortenId(incident.id, 8, 4)}: ${incident.description}`}
    >
      <div className="tag__body">
        <div className="tag-card__top">
          <span className="tag-card__id"><EncryptedId id={incident.id} lead={6} tail={4} /></span>
          <time className="tag-card__time" dateTime={incident.createdAt}>
            {formatRelative(incident.createdAt)}
          </time>
        </div>

        <h3 className="tag-card__title">{incident.description}</h3>

        <div className="tag-card__where">
          <MapPinIcon size={15} weight="fill" aria-hidden="true" />
          {hasCoords ? (
            <>
              <span className="tag-card__coords">{formatLocation(incident.latitude, incident.longitude)}</span>
              {incident.accuracyMeters !== null && (
                <span className="tag-card__accuracy">{formatAccuracy(incident.accuracyMeters)}</span>
              )}
            </>
          ) : (
            <span className="tag-card__no-location">Position not pinned (offline entry)</span>
          )}
        </div>

        <div className="tag-card__states">
          <SyncStatusBadge status={incident.syncStatus} />
          {indexState && <IndexStateBadge state={indexState} />}
          {isSelected && <span className="badge tag-card__focus">Selected on map</span>}
          {dispute && (
            <span className="badge tag-card__dispute" data-tip={dispute.note ?? DISPUTE_LABELS[dispute.reason]}>
              Flagged · {DISPUTE_LABELS[dispute.reason]}
            </span>
          )}
        </div>

        <div className="tag-card__footer">
          <span className="tag-card__cta">
            View details <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
          </span>
          {hasCoords && onLocateOnMap && (
            <button
              type="button"
              className="tag-card__map-btn"
              data-tip="Show this incident on the map"
              onClick={(e) => {
                e.stopPropagation();
                onLocateOnMap(incident);
              }}
            >
              <MapTrifoldIcon size={14} aria-hidden="true" />
              <span>Show on map</span>
            </button>
          )}
        </div>
      </div>

      <span className="tag__stub" aria-hidden="true">
        <span>{SEVERITY_WORD[incident.severity]}</span>
      </span>
    </article>
  );
}
