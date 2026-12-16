---
version: 1
slug: "src-pages-dashboardpage-tsx"
primary_target: "src/pages/DashboardPage.tsx"
related_targets: []
---

Scope: whole SecureMesh dashboard (all tabs, header, labelled sidebar, dialogs, AI drawer, map chrome). Mode: operate. Features and options unchanged, plus three Codex additions the user kept: clickable stat tiles, a pending-sync count, the labelled sidebar on wide windows. Audience priority: SIH judges watching a full-screen laptop or projector demo; field operators second. The map leads the first view.

## Direction contract

THESIS: Every incident is a triage tag. The interface borrows the START tag medics clip onto casualties (white card, grommet, perforated colour stub) so severity is read the way responders already read it; refuses the dark blue-accent ops dashboard every hackathon team ships.

OWN-WORLD: Clipboard grey ground (#EDEEEF), white tag stock, ink black (#111) for text and primary actions; colour only on severity stubs and markers: green low, yellow medium, orange high, red critical. Archivo variable, condensed heavy for titles and counts, normal width for body; Geist Mono only for IDs, coordinates and times. Phosphor icons. Perforations (dashed rules) divide tag stubs and the stat strip. Night theme: charcoal ground, graphite tags, same stub colours, white ink actions.

STORY: The operator sees their node and the map at once, reads severity from tag colour at a glance, clicks a stat or a tag to jump to it, reports with the black button in the header, and asks the AI from the same bar.

FIRST VIEWPORT: White labelled sidebar (wordmark with tag mark, five items). Header: view title left; node name with live state, Ask AI, Report incident (black), theme switch right. Work area: a map panel filling the viewport height, topped by a four-segment perforated stat strip (Incidents, Mesh nodes, Connected, Pending sync), with recent incidents as a stack of tags on the right.

FORM: Triage tags (Impeccable's pick card, re-roll round 1 of the direction roll), seed:41e63cac28a9b689. Signature move: the incident tag with its perforated severity stub, carried onto map markers; selecting a tag nudges its stub as if about to tear.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
