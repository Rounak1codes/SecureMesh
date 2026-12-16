import { formatRelative } from "../../lib/format";
import { enumWords } from "../../lib/tagLabels";
import type { LocalAuthority, NetworkStatus, Peer, PublicIdentity } from "../../types/core";

/** Beyond this many peers the ring gets crowded; the rest are listed below it. */
const MAX_DRAWN = 10;

const WIDTH = 760;
const HEIGHT = 340;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const RX = 290;
const RY = 118;
const NODE_W = 150;
const NODE_H = 44;

type LinkKind = "live" | "syncing" | "connecting" | "idle" | "none";

interface MeshViewProps {
  identity: PublicIdentity | null;
  authority: LocalAuthority | null;
  network: NetworkStatus | null;
  peers: Peer[];
  /** Brings a peer's card into view. */
  onSelectPeer?: (nodeId: string) => void;
}

/**
 * The mesh as this node sees it: itself in the middle, every peer it knows
 * around it, and the state of each link.
 *
 * Only this node's own links are drawn. The core knows whether it is connected
 * to each peer, not whether peers are connected to each other, so drawing those
 * would be inventing topology.
 */
export function MeshView({ identity, authority, network, peers, onSelectPeer }: MeshViewProps) {
  const drawn = peers.slice(0, MAX_DRAWN);
  const hidden = peers.length - drawn.length;
  // Peers still owed events. Counted as peers, not summed events: one event
  // owed to two peers is still one event. Revoked peers are never sent their
  // backlog, so they are not "behind".
  const behind = peers.filter(
    (peer) => peer.trustState !== "REVOKED" && peer.pendingEvents > 0,
  ).length;
  const connected = peers.filter((peer) => peer.connectionState === "CONNECTED").length;

  // Evenly round an ellipse, starting at the top so a single peer sits above.
  const placed = drawn.map((peer, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(drawn.length, 1);
    return {
      peer,
      x: CX + RX * Math.cos(angle),
      y: CY + RY * Math.sin(angle),
      link: linkKind(peer),
    };
  });

  return (
    <div className="mesh-view">
      <p className="mesh-view__summary">
        <strong>{connected}</strong> of {peers.length} peer{peers.length === 1 ? "" : "s"} connected
        <span aria-hidden="true"> · </span>
        <strong>{behind}</strong> peer{behind === 1 ? "" : "s"} with events pending
        {network && (
          <>
            <span aria-hidden="true"> · </span>
            {network.online ? "Transport up" : "Transport down"} ({network.transport.toUpperCase()})
          </>
        )}
      </p>

      <svg
        className="mesh-view__canvas"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`This node and ${peers.length} known peers, ${connected} connected.`}
      >
        {/* Links first, so nodes sit on top of them. */}
        {placed.map(({ peer, x, y, link }) =>
          link === "none" ? null : (
            <g key={`link-${peer.nodeId}`}>
              <line
                className={`mesh-link mesh-link--${link}`}
                x1={CX}
                y1={CY}
                x2={x}
                y2={y}
              />
              {peer.pendingEvents > 0 && peer.trustState !== "REVOKED" && (
                <g transform={`translate(${(CX + x) / 2} ${(CY + y) / 2})`}>
                  <rect className="mesh-link__badge" x={-30} y={-10} width={60} height={20} rx={5} />
                  <text className="mesh-link__count" textAnchor="middle" dy="0.35em">
                    {peer.pendingEvents} pending
                  </text>
                </g>
              )}
            </g>
          ),
        )}

        {placed.map(({ peer, x, y, link }) => (
          <g
            key={peer.nodeId}
            className={`mesh-node mesh-node--${peer.trustState.toLowerCase()} mesh-node--${link}`}
            transform={`translate(${x - NODE_W / 2} ${y - NODE_H / 2})`}
            role={onSelectPeer ? "button" : undefined}
            tabIndex={onSelectPeer ? 0 : undefined}
            aria-label={`${peer.nodeName}: ${peerStatus(peer)}`}
            onClick={() => onSelectPeer?.(peer.nodeId)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelectPeer?.(peer.nodeId);
              }
            }}
          >
            <rect className="mesh-node__card" width={NODE_W} height={NODE_H} rx={6} />
            <circle className="mesh-node__dot" cx={14} cy={NODE_H / 2} r={4} />
            <text className="mesh-node__name" x={26} y={18}>
              {peer.nodeName}
            </text>
            <text className="mesh-node__state" x={26} y={33}>
              {peerStatus(peer)}
            </text>
          </g>
        ))}

        {/* This node: the ink tag every link starts from. */}
        <g className="mesh-self" transform={`translate(${CX - 78} ${CY - 26})`}>
          <rect className="mesh-self__card" width={156} height={52} rx={7} />
          <circle className="mesh-self__hole" cx={16} cy={26} r={5} />
          <text className="mesh-self__name" x={30} y={23}>
            {identity?.nodeName ?? "This node"}
          </text>
          <text className="mesh-self__role" x={30} y={39}>
            This node{authority ? ` · ${enumWords(authority.role)}` : ""}
          </text>
        </g>
      </svg>

      {hidden > 0 && (
        <p className="mesh-view__more">
          {hidden} more peer{hidden === 1 ? "" : "s"} not drawn; all are listed below.
        </p>
      )}

      <ul className="mesh-view__legend" aria-label="Link states">
        <li><span className="mesh-key mesh-key--live" />Connected</li>
        <li><span className="mesh-key mesh-key--syncing" />Connected, syncing</li>
        <li><span className="mesh-key mesh-key--idle" />Known, not connected</li>
        <li><span className="mesh-key mesh-key--revoked" />Revoked, no link</li>
      </ul>
    </div>
  );
}

function linkKind(peer: Peer): LinkKind {
  if (peer.trustState === "REVOKED") return "none";
  if (peer.connectionState === "CONNECTED") {
    return peer.pendingEvents > 0 ? "syncing" : "live";
  }
  if (peer.connectionState === "CONNECTING") return "connecting";
  return "idle";
}

/** One short line under a peer's name. */
function peerStatus(peer: Peer): string {
  if (peer.equivocating) return "Conflicting history";
  if (peer.trustState === "REVOKED") return "Revoked";
  if (peer.trustState === "PENDING" || peer.trustState === "UNKNOWN") return "Awaiting approval";
  if (peer.connectionState === "CONNECTED") return "Connected";
  if (peer.connectionState === "CONNECTING") return "Connecting…";
  return peer.lastSeen ? `Seen ${shortWhen(peer.lastSeen)}` : "Not seen yet";
}

/** Fits a peer card: relative within a day, otherwise just the date. */
function shortWhen(iso: string): string {
  const time = new Date(iso);
  if (Number.isNaN(time.getTime())) return "earlier";
  if (Date.now() - time.getTime() < 24 * 60 * 60 * 1000) return formatRelative(iso);
  return time.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
