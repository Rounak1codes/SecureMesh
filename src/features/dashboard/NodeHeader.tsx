import { PencilSimpleIcon, SparkleIcon } from "@phosphor-icons/react";
import { ThemeSwitch } from "../../components/ThemeSwitch";
import type { NetworkStatus, PublicIdentity } from "../../types/core";

interface NodeHeaderProps {
  identity: PublicIdentity | null;
  network: NetworkStatus | null;
  onOpenAi?: () => void;
  onEditName?: () => void;
  /** Operator's local call sign, shown in place of the registered name. */
  callSign?: string | null;
}

/**
 * ixigo-inspired Live Status Hero Header.
 *
 * Uses the signature coral-crimson gradient, live transit-style status dot,
 * and bold scannable typography.
 */
export function NodeHeader({
  identity,
  network,
  onOpenAi,
  onEditName,
  callSign,
}: NodeHeaderProps) {
  const online = network?.online ?? false;
  const pendingSync = network?.pendingSync ?? 0;
  const connectedPeers = network?.connectedPeers ?? 0;

  return (
    <header className="ixigo-header">
      <div className="ixigo-header__inner">
        <div className="ixigo-header__left">
          <div className="ixigo-header__badge" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 6.5 6.5 16.5h11z" />
              <circle cx="12" cy="6.5" r="2.3" fill="currentColor" stroke="none" />
              <circle cx="6.5" cy="16.5" r="2.3" fill="currentColor" stroke="none" />
              <circle cx="17.5" cy="16.5" r="2.3" fill="currentColor" stroke="none" />
            </svg>
          </div>

          <div className="ixigo-header__title-group">
            <div className="ixigo-header__name-row">
              <h1
                className="ixigo-header__node-id"
                title={
                  identity
                    ? `${identity.nodeName} · Node ID: ${identity.nodeId}`
                    : undefined
                }
              >
                {callSign ?? identity?.nodeName ?? "SM-NODE"}
              </h1>
              {onEditName && (
                <button
                  type="button"
                  onClick={onEditName}
                  className="ixigo-header__edit"
                  title="Edit node name / alias"
                  aria-label="Edit node name"
                >
                  <PencilSimpleIcon size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="ixigo-header__substatus">
              <span className={`ixigo-live-dot ${online ? "ixigo-live-dot--active" : ""}`} />
              <span className="ixigo-live-label">
                {online ? "Live mesh" : "Standalone"}
              </span>
              <span className="ixigo-substatus-sep">·</span>
              <span>{connectedPeers} peer{connectedPeers === 1 ? "" : "s"}</span>
              {pendingSync > 0 && (
                <>
                  <span className="ixigo-substatus-sep">·</span>
                  <span className="ixigo-sync-alert">{pendingSync} sync</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="ixigo-header__right">
          {onOpenAi && (
            <button
              type="button"
              className="ixigo-header__ai-pill"
              onClick={onOpenAi}
              title="Ask SecureMesh AI (Ctrl+K)"
              aria-label="Ask SecureMesh AI (Ctrl+K)"
            >
              <SparkleIcon size={14} weight="fill" className="ixigo-header__ai-sparkle" aria-hidden="true" />
              <span className="ixigo-header__ai-text">Ask AI</span>
            </button>
          )}
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
