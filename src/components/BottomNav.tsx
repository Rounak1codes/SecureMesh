import type { ReactNode } from "react";
import { Map, AlertTriangle, Radio, MessageCircle, User } from "lucide-react";

export type NavTab = "map" | "incidents" | "mesh" | "intel" | "node";

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  pendingSyncCount?: number;
  unapprovedPeersCount?: number;
}

interface NavItem {
  id: NavTab;
  label: string;
  badge?: number;
  icon: (isActive: boolean) => ReactNode;
}

/**
 * District UI floating bottom navigation dock featuring:
 * - Frosted glassmorphism container with specular border
 * - Spring-physics animated sliding capsule indicator
 * - Dual-state crisp vector iconography with active micro-accents
 * - Tactile micro-interactions and knockout pill notification badges
 */
export function BottomNav({
  activeTab,
  onChange,
  pendingSyncCount = 0,
  unapprovedPeersCount = 0,
}: BottomNavProps) {
  const items: NavItem[] = [
    {
      id: "map",
      label: "Map",
      icon: (isActive: boolean) => (
        <Map
          size={20}
          strokeWidth={2}
          className="district-icon"
          aria-hidden="true"
        />
      ),
    },
    {
      id: "incidents",
      label: "Incidents",
      badge: pendingSyncCount > 0 ? pendingSyncCount : undefined,
      icon: (isActive: boolean) => (
        <AlertTriangle
          size={20}
          strokeWidth={2}
          className="district-icon"
          aria-hidden="true"
        />
      ),
    },
    {
      id: "mesh",
      label: "Mesh",
      badge: unapprovedPeersCount > 0 ? unapprovedPeersCount : undefined,
      icon: (isActive: boolean) => (
        <Radio
          size={20}
          strokeWidth={2}
          className="district-icon"
          aria-hidden="true"
        />
      ),
    },
    {
      id: "intel",
      label: "AI Intel",
      icon: (isActive: boolean) => (
        <MessageCircle
          size={20}
          strokeWidth={2}
          className="district-icon"
          aria-hidden="true"
        />
      ),
    },
    {
      id: "node",
      label: "My Node",
      icon: (isActive: boolean) => (
        <User
          size={20}
          strokeWidth={2}
          className="district-icon"
          aria-hidden="true"
        />
      ),
    },
  ];

  const activeIndex = items.findIndex((item) => item.id === activeTab);
  const safeIndex = activeIndex >= 0 ? activeIndex : 0;

  return (
    <nav
      className="district-bottom-dock ixigo-bottom-dock"
      aria-label="Tactical Navigation"
      role="navigation"
    >
      <div
        className="district-bottom-dock__bar ixigo-bottom-dock__bar"
        style={{ "--active-index": safeIndex } as React.CSSProperties}
        role="tablist"
      >
        {/* Animated sliding capsule indicator */}
        <div
          className="district-bottom-dock__indicator"
          aria-hidden="true"
        />

        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`district-bottom-dock__tab ixigo-bottom-dock__tab ${
                isActive ? "district-bottom-dock__tab--active ixigo-bottom-dock__tab--active" : ""
              }`}
              onClick={() => onChange(item.id)}
              aria-selected={isActive}
              role="tab"
              id={`tab-${item.id}`}
              aria-controls={`panel-${item.id}`}
            >
              <div className="district-bottom-dock__icon-box ixigo-bottom-dock__icon-box">
                {item.icon(isActive)}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className="district-bottom-dock__badge ixigo-bottom-dock__badge"
                    aria-label={`${item.badge} notifications`}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>
              <span className="district-bottom-dock__label ixigo-bottom-dock__label">
                {item.label}
              </span>
              {isActive && (
                <span className="district-bottom-dock__dot" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
