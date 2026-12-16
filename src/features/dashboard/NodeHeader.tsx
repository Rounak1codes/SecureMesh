import { PencilSimpleIcon, PlusIcon, SparkleIcon } from "@phosphor-icons/react";
import { BrandMark } from "../../components/BrandMark";
import { NAV_LABELS, type NavTab } from "../../components/BottomNav";
import { ThemeSwitch } from "../../components/ThemeSwitch";
import type { NetworkStatus, PublicIdentity } from "../../types/core";

interface NodeHeaderProps {
  identity: PublicIdentity | null;
  network: NetworkStatus | null;
  activeTab: NavTab;
  onOpenAi: () => void;
  onEditName: () => void;
  onReport: () => void;
  /** Operator's local call sign, shown in place of the registered name. */
  callSign?: string | null;
}

export function NodeHeader({ identity, network, activeTab, onOpenAi, onEditName, onReport, callSign }: NodeHeaderProps) {
  const status = network == null ? "Connecting" : network.online ? "Live mesh" : "Standalone";
  const peers = network ? `${network.connectedPeers} peer${network.connectedPeers === 1 ? "" : "s"}` : null;
  const name = callSign ?? identity?.nodeName ?? "Local node";

  return (
    <header className="workspace-header">
      <div className="workspace-header__brand">
        <BrandMark />
      </div>
      <h1 className="workspace-header__title">{NAV_LABELS[activeTab]}</h1>

      <div className="workspace-header__actions">
        <div
          className="workspace-header__node"
          data-tip={identity ? `${identity.nodeName} · Node ID: ${identity.nodeId}` : undefined}
        >
          <span className={`workspace-header__dot${network?.online ? " workspace-header__dot--live" : ""}`} aria-hidden="true" />
          <span className="workspace-header__node-text">
            <strong>{name}</strong>
            <span>{status}{peers ? ` · ${peers}` : ""}</span>
          </span>
          <button
            type="button"
            className="workspace-header__edit"
            onClick={onEditName}
            aria-label="Edit local call sign"
            data-tip="Edit call sign"
          >
            <PencilSimpleIcon size={15} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="workspace-header__ai"
          onClick={onOpenAi}
          data-tip="Ask the local AI"
          data-tip-kbd="Ctrl K"
          aria-label="Ask SecureMesh AI (Ctrl+K)"
        >
          <SparkleIcon size={16} weight="fill" aria-hidden="true" />
          <span>Ask AI</span>
          <kbd>Ctrl K</kbd>
        </button>

        <button type="button" className="workspace-header__report" onClick={onReport}>
          <PlusIcon size={16} weight="bold" aria-hidden="true" />
          <span>Report incident</span>
        </button>

        <ThemeSwitch />
      </div>
    </header>
  );
}
