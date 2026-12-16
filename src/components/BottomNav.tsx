import {
  BrainIcon, BroadcastIcon, IdentificationCardIcon, MapTrifoldIcon, TagIcon,
  type Icon,
} from "@phosphor-icons/react";
import { BrandMark } from "./BrandMark";

export type NavTab = "map" | "incidents" | "mesh" | "intel" | "node";

export const NAV_LABELS: Record<NavTab, string> = {
  map: "Map",
  incidents: "Incidents",
  mesh: "Mesh network",
  intel: "Intelligence",
  node: "My node",
};

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  pendingSyncCount?: number;
  unapprovedPeersCount?: number;
}

const ITEMS: { id: NavTab; compactLabel: string; icon: Icon }[] = [
  { id: "map", compactLabel: "Map", icon: MapTrifoldIcon },
  { id: "incidents", compactLabel: "Incidents", icon: TagIcon },
  { id: "mesh", compactLabel: "Mesh", icon: BroadcastIcon },
  { id: "intel", compactLabel: "AI Intel", icon: BrainIcon },
  { id: "node", compactLabel: "My Node", icon: IdentificationCardIcon },
];

/** A labelled sidebar on wide windows and a bottom dock in compact ones. */
export function BottomNav({ activeTab, onChange, pendingSyncCount = 0, unapprovedPeersCount = 0 }: BottomNavProps) {
  const badges: Partial<Record<NavTab, number>> = {
    incidents: pendingSyncCount,
    mesh: unapprovedPeersCount,
  };
  return (
    <nav className="workspace-nav" aria-label="Main">
      <div className="workspace-nav__brand">
        <BrandMark />
        <strong>SecureMesh</strong>
      </div>
      <div className="workspace-nav__items">
        {ITEMS.map(({ id, compactLabel, icon: ItemIcon }) => {
          const badge = badges[id] ?? 0;
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              id={`tab-${id}`}
              className={`workspace-nav__item${active ? " workspace-nav__item--active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(id)}
            >
              <ItemIcon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
              <span className="workspace-nav__full-label">{NAV_LABELS[id]}</span>
              <span className="workspace-nav__compact-label">{compactLabel}</span>
              {badge > 0 && (
                <span className="workspace-nav__badge" aria-label={`${badge} pending`}>
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
