import { MessageCircle, Edit3 } from "lucide-react";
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
          <div className="ixigo-header__badge">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--brand)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5.5" x2="5.5" y2="17.5" />
              <line x1="12" y1="5.5" x2="18.5" y2="17.5" />
              <line x1="5.5" y1="17.5" x2="18.5" y2="17.5" />
              <circle cx="12" cy="5.5" r="2.8" fill="var(--brand)" stroke="none" />
              <circle cx="5.5" cy="17.5" r="2.8" fill="var(--brand)" stroke="none" />
              <circle cx="18.5" cy="17.5" r="2.8" fill="var(--brand)" stroke="none" />
            </svg>
            <span>MESH</span>
          </div>

          <div className="ixigo-header__title-group">
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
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
                  className="button--ghost"
                  style={{
                    padding: "2px 5px",
                    minHeight: "unset",
                    height: "22px",
                    borderRadius: "4px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                  title="Edit node name / alias"
                  aria-label="Edit node name"
                >
                  <Edit3 size={12} strokeWidth={2} />
                </button>
              )}
            </div>
            <div className="ixigo-header__substatus">
              <span className={`ixigo-live-dot ${online ? "ixigo-live-dot--active" : ""}`} />
              <span className="ixigo-live-label">
                {online ? "LIVE MESH" : "STANDALONE"}
              </span>
              <span className="ixigo-substatus-sep">•</span>
              <span>{connectedPeers} peer{connectedPeers === 1 ? "" : "s"}</span>
              {pendingSync > 0 && (
                <>
                  <span className="ixigo-substatus-sep">•</span>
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
              <MessageCircle size={14} strokeWidth={2} />
              <span className="ixigo-header__ai-text">Ask AI</span>
            </button>
          )}
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
