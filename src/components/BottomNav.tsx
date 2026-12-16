import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  BrainIcon, BroadcastIcon, IdentificationCardIcon, KeyboardIcon, MapTrifoldIcon, TagIcon,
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
  onShowShortcuts?: () => void;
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

/** Tab order, which is also the number key that opens each tab. */
export const NAV_ORDER: NavTab[] = ITEMS.map((item) => item.id);

/** A labelled sidebar on wide windows and a bottom dock in compact ones. */
export function BottomNav({
  activeTab, onChange, onShowShortcuts, pendingSyncCount = 0, unapprovedPeersCount = 0,
}: BottomNavProps) {
  const badges: Partial<Record<NavTab, number>> = {
    incidents: pendingSyncCount,
    mesh: unapprovedPeersCount,
  };

  // One ink block slides to the active item instead of each item filling in,
  // so a tab change reads as movement from one place to the next.
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const place = () => {
      const item = list.querySelector<HTMLElement>(`#tab-${activeTab}`);
      if (!item) return;
      setIndicator({
        width: item.offsetWidth,
        height: item.offsetHeight,
        transform: `translate(${item.offsetLeft}px, ${item.offsetTop}px)`,
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeTab]);

  return (
    <nav className="workspace-nav" aria-label="Main">
      <div className="workspace-nav__brand">
        <BrandMark />
        <strong>SecureMesh</strong>
      </div>
      <div className="workspace-nav__items" ref={listRef}>
        {indicator && <span className="workspace-nav__indicator" style={indicator} aria-hidden="true" />}
        {ITEMS.map(({ id, compactLabel, icon: ItemIcon }, index) => {
          const badge = badges[id] ?? 0;
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              id={`tab-${id}`}
              className={`workspace-nav__item${active ? " workspace-nav__item--active" : ""}`}
              aria-current={active ? "page" : undefined}
              aria-keyshortcuts={String(index + 1)}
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
              <kbd className="workspace-nav__key" aria-hidden="true">{index + 1}</kbd>
            </button>
          );
        })}
      </div>
      {onShowShortcuts && (
        <button
          type="button"
          className="workspace-nav__shortcuts"
          onClick={onShowShortcuts}
          aria-keyshortcuts="?"
        >
          <KeyboardIcon size={18} aria-hidden="true" />
          <span>Shortcuts</span>
          <kbd aria-hidden="true">?</kbd>
        </button>
      )}
    </nav>
  );
}
