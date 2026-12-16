import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { Alert } from "../components/Alert";
import { BottomNav, NAV_ORDER, type NavTab } from "../components/BottomNav";
import { ShortcutsDialog } from "../components/ShortcutsDialog";
import { Toaster } from "../components/Toaster";
import { TooltipLayer } from "../components/TooltipLayer";
import { notify } from "../lib/toast";
import { CountUp } from "../components/CountUp";
import { ArrowRightIcon, MagnifyingGlassIcon, PlusIcon, SparkleIcon, XIcon } from "@phosphor-icons/react";
import { SEVERITY_WORD, SYNC_WORD } from "../lib/tagLabels";
import { Panel } from "../components/Panel";
import { EncryptedId } from "../components/EncryptedId";
import { NodeHeader } from "../features/dashboard/NodeHeader";
import { NodeIdentityPanel } from "../features/dashboard/NodeIdentityPanel";
import { SystemStatusPanel } from "../features/dashboard/SystemStatusPanel";
import { CreateIncidentDialog } from "../features/incidents/CreateIncidentDialog";
import { IncidentCard } from "../features/incidents/IncidentCard";
import { IncidentDetailsDialog } from "../features/incidents/IncidentDetailsDialog";
import { SituationBriefPanel } from "../features/intelligence/SituationBriefPanel";
import { MeshView } from "../features/network/MeshView";
import { TacticalMap } from "../features/map/TacticalMap";
import { AskAiDrawer } from "../features/intelligence/AskAiDrawer";
import { IntelligencePanel } from "../features/intelligence/IntelligencePanel";
import { KnowledgeBasePanel } from "../features/intelligence/KnowledgeBasePanel";
import { PeerPanel } from "../features/network/PeerPanel";
import {
  CoreError,
  getIncidentIndexStates,
  getIncidents,
  getLocalAuthority,
  getIntelligenceStatus,
  getNetworkStatus,
  getNodeIdentity,
  getPeerLocations,
  getPeers,
  getSystemStatus,
} from "../lib/ipc";
import { formatRelative } from "../lib/format";
import { useLocalAnnotations, type DisputeReason } from "../lib/localAnnotations";
import type {
  Incident,
  IncidentIndexState,
  IndexState,
  IntelligenceStatus,
  LocalAuthority,
  NetworkStatus,
  Peer,
  PublicIdentity,
  SystemStatus,
  PeerLocationView,
  Severity,
} from "../types/core";

const REFRESH_INTERVAL_MS = 2000;

/** Tags beside the map: enough to fill the column at a laptop height. */
const RECENT_ON_MAP = 6;

export function DashboardPage() {
  const [identity, setIdentity] = useState<PublicIdentity | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [network, setNetwork] = useState<NetworkStatus | null>(null);
  const [peers, setPeers] = useState<Peer[]>([]);
  const [peerLocations, setPeerLocations] = useState<PeerLocationView[]>([]);
  const [authority, setAuthority] = useState<LocalAuthority | null>(null);
  const [intelligence, setIntelligence] = useState<IntelligenceStatus | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [indexStates, setIndexStates] = useState<IncidentIndexState[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Incident | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  // The map column shows the computed brief first; the latest tags are a tap away.
  const [sideView, setSideView] = useState<"brief" | "recent">("brief");
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Edit node name dialog state
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  const { callSign, setCallSign, disputeFor, flagIncident, clearFlag } =
    useLocalAnnotations();

  // Global Ctrl+K / Cmd+K listener to toggle Ask SecureMesh AI drawer from anywhere
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setAiDrawerOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Active view tab for mobile / tablet layout
  const [activeTab, setActiveTabNow] = useState<NavTab>("map");
  // Tab changes run as a view transition where the webview supports it, so
  // the outgoing tab dissolves while the new one rises in (see polish.css).
  const setActiveTab = useCallback((tab: NavTab) => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("startViewTransition" in document)) {
      setActiveTabNow(tab);
      return;
    }
    const root = document.documentElement;
    root.classList.add("tab-transition");
    const transition = document.startViewTransition(() => flushSync(() => setActiveTabNow(tab)));
    transition.finished.finally(() => root.classList.remove("tab-transition"));
  }, []);

  // Filter state for incidents feed
  const [severityFilter, setSeverityFilter] = useState<Severity | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [
        nextStatus,
        nextNetwork,
        nextPeers,
        nextPeerLocations,
        nextIncidents,
        nextIndexStates,
        nextAuthority,
        nextIntelligence,
      ] = await Promise.all([
        getSystemStatus(),
        getNetworkStatus(),
        getPeers(),
        getPeerLocations(),
        getIncidents(),
        getIncidentIndexStates(),
        getLocalAuthority(),
        getIntelligenceStatus(),
      ]);

      setSystemStatus(nextStatus);
      setNetwork(nextNetwork);
      setPeers(nextPeers);
      setPeerLocations(nextPeerLocations);
      setIncidents(nextIncidents);
      setIndexStates(nextIndexStates);
      setAuthority(nextAuthority);
      setIntelligence(nextIntelligence);
      setError(null);
    } catch (raw) {
      const coreError = raw as CoreError;
      setError(coreError.message ?? "The SecureMesh core did not respond.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getNodeIdentity()
      .then((value) => {
        if (!cancelled) setIdentity(value);
      })
      .catch((raw: CoreError) => {
        if (!cancelled) {
          setError(raw.message ?? "The SecureMesh core did not respond.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const indexStateMap = useMemo(
    () => new Map<string, IndexState>(indexStates.map((e) => [e.incidentId, e.state])),
    [indexStates],
  );

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      if (severityFilter !== "ALL" && incident.severity !== severityFilter) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesDesc = incident.description.toLowerCase().includes(query);
        const matchesId = incident.id.toLowerCase().includes(query);
        if (!matchesDesc && !matchesId) return false;
      }
      return true;
    });
  }, [incidents, severityFilter, searchQuery]);

  const counts = useMemo(() => {
    const res: Record<Severity | "ALL", number> = {
      ALL: incidents.length,
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };
    for (const inc of incidents) {
      if (res[inc.severity] !== undefined) {
        res[inc.severity]++;
      }
    }
    return res;
  }, [incidents]);

  const pendingCount = network?.pendingSync ?? 0;
  const hasOverviewData = network !== null;
  const unapprovedPeersCount = peers.filter((p) => p.trustState === "PENDING").length;

  const handleLocateOnMap = useCallback((incident: Incident) => {
    setSelected(incident);
    setDetailsOpen(false);
    setActiveTab("map");
  }, []);

  // The call sign sits beside the node's real name rather than replacing it:
  // `identity.nodeName` is what peers see and stays exactly as the keystore
  // recorded it.
  const handleOpenEditName = useCallback(() => {
    setNewName(callSign ?? "");
    setNameError(null);
    setEditNameOpen(true);
  }, [callSign]);

  const handleSaveName = useCallback(() => {
    const trimmed = newName.trim();
    if (trimmed.length > 32) {
      setNameError("Call sign cannot exceed 32 characters");
      return;
    }
    // Empty clears the call sign and falls back to the node's own name.
    setNameError(null);
    setCallSign(trimmed === "" ? null : trimmed);
    setEditNameOpen(false);
    notify(trimmed === "" ? "Call sign cleared" : `Call sign set to ${trimmed}`);
  }, [newName, setCallSign]);

  // Changes only when the stored records do, so the brief is not recomputed
  // on every poll.
  const incidentsKey = `${incidents.length}:${incidents[0]?.id ?? ""}`;

  // Node ID to name, for timeline entries written by peers.
  const nodeNames = useMemo(
    () => new Map(peers.map((peer) => [peer.nodeId, peer.nodeName] as const)),
    [peers],
  );

  // A peer picked in the mesh view: bring its card into view and mark it briefly.
  const focusPeer = useCallback((nodeId: string) => {
    const row = document.getElementById(`peer-${nodeId}`);
    if (!row) return;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.classList.add("peer-row--focus");
    window.setTimeout(() => row.classList.remove("peer-row--focus"), 1600);
  }, []);

  // With nothing selected the details dialog is closed, however the selection
  // was cleared. Escape on the map clears it and unmounts the dialog before the
  // dialog's own Escape handler can run, which used to leave it flagged open and
  // reopen it on the next selection.
  useEffect(() => {
    if (!selected) setDetailsOpen(false);
  }, [selected]);

  // Escape closes the call-sign dialog, as it does every other dialog.
  useEffect(() => {
    if (!editNameOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditNameOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editNameOpen]);

  // Reports are evidence. One that turns out to be wrong is marked with this
  // node's own assessment and kept, rather than deleted.
  const handleFlagIncident = useCallback(
    (id: string, reason: DisputeReason, note?: string) => {
      flagIncident(id, reason, note);
      notify("Flag saved on this device");
    },
    [flagIncident],
  );

  const handleClearFlag = useCallback(
    (id: string) => {
      clearFlag(id);
      notify("Flag cleared");
    },
    [clearFlag],
  );

  // Linear-style single keys: 1-5 open the tabs, N reports, / searches and ?
  // lists them all. They stay out of the way while typing or while any dialog
  // or the AI drawer is open.
  const anyOverlayOpen = dialogOpen || detailsOpen || editNameOpen || aiDrawerOpen || shortcutsOpen;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (anyOverlayOpen || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;

      const tabIndex = Number(event.key) - 1;
      if (Number.isInteger(tabIndex) && tabIndex >= 0 && tabIndex < NAV_ORDER.length) {
        event.preventDefault();
        setActiveTab(NAV_ORDER[tabIndex]);
      } else if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setDialogOpen(true);
      } else if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen(true);
      } else if (event.key === "/") {
        event.preventDefault();
        setActiveTab("incidents");
        // The incidents tab mounts after the view transition, so wait for it.
        let tries = 0;
        const focusSearch = () => {
          const input = document.getElementById("incident-search");
          if (input) input.focus();
          else if (tries++ < 30) window.requestAnimationFrame(focusSearch);
        };
        window.requestAnimationFrame(focusSearch);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [anyOverlayOpen, setActiveTab]);

  return (
    <div className="mobile-app-shell">
      <NodeHeader
        identity={identity}
        network={network}
        activeTab={activeTab}
        onOpenAi={() => setAiDrawerOpen(true)}
        onReport={() => setDialogOpen(true)}
        onEditName={handleOpenEditName}
        callSign={callSign}
      />

      <main className="mobile-main">
        {error && <Alert title="Core unavailable" message={error} />}

        {/* 1. MAP VIEW (Always mounted so Canvas projection and Pan/Zoom are preserved) */}
        <div
          className={`mobile-view mobile-view--map ${activeTab === "map" ? "mobile-view--active" : "mobile-view--hidden"}`}
        >
          <section className="ops-map" aria-label="Map">
            <div className="ops-strip" role="group" aria-label="Node status">
              <button type="button" className="ops-stat" onClick={() => setActiveTab("incidents")} aria-label={`${incidents.length} incidents, open incident feed`}>
                {hasOverviewData ? <CountUp className="ops-stat__val" value={incidents.length} /> : <span className="ops-stat__val">—</span>}
                <span className="ops-stat__lbl">Incidents</span>
              </button>
              <button type="button" className="ops-stat" onClick={() => setActiveTab("mesh")} aria-label={`${peers.length} mesh nodes, open mesh network`}>
                {hasOverviewData ? <CountUp className="ops-stat__val" value={peers.length} /> : <span className="ops-stat__val">—</span>}
                <span className="ops-stat__lbl">Mesh nodes</span>
              </button>
              <button type="button" className="ops-stat" onClick={() => setActiveTab("mesh")} aria-label={`${network?.connectedPeers ?? 0} connected peers, open mesh network`}>
                {hasOverviewData ? <CountUp className="ops-stat__val" value={network?.connectedPeers ?? 0} /> : <span className="ops-stat__val">—</span>}
                <span className="ops-stat__lbl">Connected</span>
              </button>
              <button
                type="button"
                className={`ops-stat${pendingCount > 0 ? " ops-stat--pending" : ""}`}
                onClick={() => setActiveTab("mesh")}
                aria-label={`${pendingCount} records pending sync, open mesh network`}
              >
                {hasOverviewData ? <CountUp className="ops-stat__val" value={pendingCount} /> : <span className="ops-stat__val">—</span>}
                <span className="ops-stat__lbl">Pending sync</span>
              </button>
            </div>
            <div className="mobile-map-container">
            <TacticalMap
              incidents={incidents}
              peers={peers}
              peerLocations={peerLocations}
              identity={identity}
              indexStates={indexStates}
              status={systemStatus?.map}
              selected={selected}
              onSelect={setSelected}
              onOpenDetails={(incident) => {
                setSelected(incident);
                setActiveTab("incidents");
                setDetailsOpen(false);
              }}
            />
            </div>
          </section>

          <aside className="ops-side" aria-label="Incidents on the map">
            {selected ? (
              <article className={`ops-selected tag tag--${selected.severity.toLowerCase()}`}>
                <div className="tag__body">
                  <div className="ops-selected__top">
                    <span className="ops-selected__kicker">Selected on map</span>
                    <button
                      type="button"
                      className="ops-selected__close"
                      onClick={() => setSelected(null)}
                      aria-label="Dismiss preview"
                    >
                      <XIcon size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="ops-selected__desc">{selected.description}</p>
                  <dl className="ops-selected__facts">
                    <div><dt>Record</dt><dd><EncryptedId id={selected.id} lead={6} tail={4} /></dd></div>
                    <div><dt>Reported</dt><dd>{formatRelative(selected.createdAt)}</dd></div>
                    <div>
                      <dt>Position</dt>
                      <dd>
                        {selected.latitude != null && selected.longitude != null
                          ? `${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}`
                          : "No GPS fix"}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="button button--primary ops-selected__open"
                    onClick={() => {
                      setActiveTab("incidents");
                      setDetailsOpen(true);
                    }}
                  >
                    View record <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
                  </button>
                </div>
                <span className="tag__stub" aria-label={`Severity ${selected.severity}`}>
                  <span>{SEVERITY_WORD[selected.severity]}</span>
                </span>
              </article>
            ) : (
              <>
                <div className="segmented ops-side__switch" role="tablist" aria-label="Map column">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sideView === "brief"}
                    className={sideView === "brief" ? "segmented__btn segmented__btn--active" : "segmented__btn"}
                    onClick={() => setSideView("brief")}
                  >
                    Situation brief
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sideView === "recent"}
                    className={sideView === "recent" ? "segmented__btn segmented__btn--active" : "segmented__btn"}
                    onClick={() => setSideView("recent")}
                  >
                    Recent incidents
                  </button>
                </div>
                {sideView === "brief" ? (
                  <SituationBriefPanel
                    incidentsKey={incidentsKey}
                    modelReady={intelligence?.state === "READY"}
                    onSelectIncident={(incidentId) => {
                      const target = incidents.find((item) => item.id === incidentId);
                      if (target) setSelected(target);
                    }}
                  />
                ) : (
              <>
                <header className="ops-side__head">
                  <h2>Recent incidents</h2>
                  <span>
                    {incidents.length === 0
                      ? "None recorded"
                      : `Latest ${Math.min(RECENT_ON_MAP, incidents.length)} of ${incidents.length}`}
                  </span>
                </header>
                <div className="ops-side__list">
                  {incidents.slice(0, RECENT_ON_MAP).map((inc, index) => (
                    <button
                      key={inc.id}
                      type="button"
                      className={`tag tag--${inc.severity.toLowerCase()}`}
                      style={{ "--i": index } as CSSProperties}
                      onClick={() => setSelected(inc)}
                    >
                      <span className="tag__body">
                        <span className="tag__title">{inc.description}</span>
                        <span className="tag__meta">
                          <span>{formatRelative(inc.createdAt)}</span>
                          <span>{SYNC_WORD[inc.syncStatus]}</span>
                        </span>
                      </span>
                      <span className="tag__stub"><span>{SEVERITY_WORD[inc.severity]}</span></span>
                    </button>
                  ))}
                  {incidents.length === 0 && (
                    <div className="ops-empty">
                      <strong>{hasOverviewData ? "No incidents yet" : "Waiting for the local core"}</strong>
                      <span>
                        {hasOverviewData
                          ? "Reports appear here as soon as they are recorded."
                          : "Incident records appear once the core is available."}
                      </span>
                    </div>
                  )}
                </div>
                {incidents.length > 0 && (
                  <button type="button" className="ops-side__link" onClick={() => setActiveTab("incidents")}>
                    All incidents <ArrowRightIcon size={15} aria-hidden="true" />
                  </button>
                )}
              </>
                )}
              </>
            )}
          </aside>
        </div>

        {/* 2. INCIDENTS VIEW */}
        {activeTab === "incidents" && (
          <div className="mobile-view mobile-view--scrollable">
            <div className="mobile-section-header">
              <div className="mobile-section-header__title-row">
                <h2 className="mobile-section-title">Incident feed</h2>
                <span className="mobile-section-subtitle">
                  {incidents.length} stored · {pendingCount} awaiting sync
                </span>
              </div>

              {/* Severity filter pills with count badges */}
              <div className="filter-chips" role="toolbar" aria-label="Filter incidents by severity">
                {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    className={`filter-chip ${severityFilter === sev ? "filter-chip--active" : ""}`}
                    onClick={() => setSeverityFilter(sev)}
                  >
                    <span>{sev === "ALL" ? "All" : SEVERITY_WORD[sev]}</span>
                    <span className="filter-chip__count">{counts[sev]}</span>
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="mobile-search-bar">
                <div className="mobile-search-wrapper">
                  <MagnifyingGlassIcon size={16} className="mobile-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    id="incident-search"
                    className="input mobile-search-input"
                    placeholder="Search description, station, or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search incidents"
                  />
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    className="button button--ghost button--compact"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="loading-stack" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton skeleton--card" />
                ))}
              </div>
            ) : filteredIncidents.length === 0 ? (
              <div className="empty-state empty-state--tag">
                <p className="empty-state__title">
                  {incidents.length === 0 ? "No incidents recorded" : "No matching incidents"}
                </p>
                <p className="empty-state__hint">
                  {incidents.length === 0
                    ? "Use Report incident to record one. It is stored on this device and needs no internet."
                    : "Nothing matches this search and severity filter."}
                </p>
                {incidents.length > 0 && (
                  <button
                    type="button"
                    className="button button--secondary button--compact"
                    onClick={() => {
                      setSearchQuery("");
                      setSeverityFilter("ALL");
                    }}
                  >
                    Clear search and filter
                  </button>
                )}
              </div>
            ) : (
              <div className="incident-card-list">
                {filteredIncidents.map((incident) => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    indexState={indexStateMap.get(incident.id)}
                    dispute={disputeFor(incident.id)}
                    isSelected={selected?.id === incident.id}
                    onSelect={(inc) => {
                      setSelected(inc);
                      setDetailsOpen(true);
                    }}
                    onLocateOnMap={handleLocateOnMap}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. MESH NETWORK VIEW */}
        {activeTab === "mesh" && (
          <div className="mobile-view mobile-view--scrollable">
            <div className="mobile-section-header">
              <h2 className="mobile-section-title">Mesh network</h2>
              <span className="mobile-section-subtitle">
                {peers.length} discovered · {unapprovedPeersCount} pending approval
              </span>
            </div>

            <div className="mobile-panel-stack mobile-panel-stack--mesh">
              <Panel title="Mesh view" subtitle="Links from this node, live">
                <MeshView
                  identity={identity}
                  authority={authority}
                  network={network}
                  peers={peers}
                  onSelectPeer={focusPeer}
                />
              </Panel>
              <PeerPanel
                peers={peers}
                network={network}
                authority={authority}
                onChanged={() => void refresh()}
              />
            </div>
          </div>
        )}

        {/* 4. LOCAL AI / INTELLIGENCE VIEW */}
        {activeTab === "intel" && (
          <div className="mobile-view mobile-view--scrollable">
            <div className="mobile-section-header">
              <div className="section-head-row">
                <div>
                  <h2 className="mobile-section-title">Field intelligence</h2>
                  <span className="mobile-section-subtitle">On-device inference, embeddings and field manuals</span>
                </div>
                <button
                  type="button"
                  className="button button--secondary button--compact"
                  onClick={() => setAiDrawerOpen(true)}
                  data-tip="Ask the local AI"
                  data-tip-kbd="Ctrl K"
                >
                  <SparkleIcon size={15} weight="fill" aria-hidden="true" />
                  <span>Query AI</span>
                </button>
              </div>
            </div>

            <div className="mobile-panel-stack">
              <IntelligencePanel status={intelligence} />
              <KnowledgeBasePanel
                status={intelligence}
                onChanged={() => void refresh()}
              />
            </div>
          </div>
        )}

        {/* 5. NODE & SYSTEM VIEW */}
        {activeTab === "node" && (
          <div className="mobile-view mobile-view--scrollable mobile-view--node">
            <div className="mobile-section-header">
              <h2 className="mobile-section-title">Node diagnostics</h2>
              <span className="mobile-section-subtitle">Local storage & cryptographic identity</span>
            </div>

            <div className="mobile-panel-stack">
              <NodeIdentityPanel
                identity={identity}
                onEditName={handleOpenEditName}
                callSign={callSign}
              />
              <SystemStatusPanel status={systemStatus} />

              <Panel title="Edge transport and protocol">
                <div className="key-value key-value--spec">
                  <div className="key-value__row">
                    <span className="key-value__key">Transport</span>
                    <span className="key-value__value">libp2p QUIC · TLS 1.3 encrypted</span>
                  </div>
                  <div className="key-value__row">
                    <span className="key-value__key">Discovery</span>
                    <span className="key-value__value">Local link mDNS broadcast</span>
                  </div>
                  <div className="key-value__row">
                    <span className="key-value__key">Storage</span>
                    <span className="key-value__value">SQLite 3 embedded on this device</span>
                  </div>
                  <div className="key-value__row">
                    <span className="key-value__key">Platform</span>
                    <span className="key-value__value">Tauri 2 · Rust Core (Zero Cloud)</span>
                  </div>
                </div>
              </Panel>
            </div>
          </div>
        )}

        {/* Tactical Floating Action Button (FAB) for 1-thumb quick incident creation */}
        {(activeTab === "map" || activeTab === "incidents") && (
          <button
            type="button"
            className="tactical-fab"
            onClick={() => setDialogOpen(true)}
            aria-label="Report new incident"
          >
            <PlusIcon size={20} weight="bold" aria-hidden="true" />
            <span className="tactical-fab__label">Report</span>
          </button>
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        onShowShortcuts={() => setShortcutsOpen(true)}
        pendingSyncCount={pendingCount}
        unapprovedPeersCount={unapprovedPeersCount}
      />

      {/* Touch-Friendly Dialogs */}
      {dialogOpen && (
        <CreateIncidentDialog
          onClose={() => setDialogOpen(false)}
          onCreated={(incident) => {
            void refresh();
            notify(`${SEVERITY_WORD[incident.severity]} incident recorded`);
          }}
        />
      )}

      {selected && detailsOpen && (
        <IncidentDetailsDialog
          incident={incidents.find((item) => item.id === selected.id) ?? selected}
          onClose={() => setDetailsOpen(false)}
          onLocateOnMap={handleLocateOnMap}
          dispute={disputeFor(selected.id)}
          onFlag={handleFlagIncident}
          onClearFlag={handleClearFlag}
          intelligence={intelligence}
          onOpenIncident={(incidentId) => {
            const next = incidents.find((item) => item.id === incidentId);
            if (next) setSelected(next);
          }}
          ownNodeId={identity?.nodeId ?? null}
          nodeNames={nodeNames}
        />
      )}

      {/* Edit Node Display Name / Alias Dialog */}
      {editNameOpen && (
        <div className="dialog-backdrop" onClick={() => setEditNameOpen(false)}>
          <div
            className="dialog dialog--narrow"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-node-name-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="dialog__header">
              <h2 id="edit-node-name-title" className="dialog__title">
                Set call sign
              </h2>
              <button
                type="button"
                className="dialog__close-btn"
                onClick={() => setEditNameOpen(false)}
                aria-label="Close"
              >
                <XIcon size={16} aria-hidden="true" />
              </button>
            </header>

            <div className="dialog__body">
              <p className="dialog__intro">
                A call sign for your own reference on this device. The node's
                registered name and its cryptographic Node ID are unchanged, and
                peers continue to see the node exactly as before. Leave blank to
                clear it.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveName();
                }}
              >
                <div className="field">
                  <label htmlFor="node-name-input" className="field__label">
                    Call sign
                  </label>
                  <span className="field__hint">
                    Registered as {identity?.nodeName ?? "unknown"}
                  </span>
                  <input
                    id="node-name-input"
                    type="text"
                    className="input"
                    value={newName}
                    maxLength={32}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. ALPHA-BASE-01"
                    autoFocus
                  />
                  {nameError && (
                    <span className="field__error" role="alert">
                      {nameError}
                    </span>
                  )}
                </div>

                <div className="dialog__actions">
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => setEditNameOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="button button--primary">
                    {newName.trim() ? "Save call sign" : "Clear call sign"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Global Slide-Over Tactical AI Drawer */}
      <AskAiDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        status={intelligence}
        onNavigateToIntel={() => {
          setActiveTab("intel");
        }}
      />

      {shortcutsOpen && <ShortcutsDialog onClose={() => setShortcutsOpen(false)} />}

      <Toaster />
      <TooltipLayer />
    </div>
  );
}
