# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(Tauri 2 desktop app; React 19 + Vite UI rendered in a webview.)

## Users

Disaster-response field operators running a SecureMesh node on a laptop in a command tent, vehicle or shelter, often at night and over long shifts. They log incidents, watch nearby mesh peers, read the tactical map and ask the local AI for situation briefs. Secondary audience: Smart India Hackathon 2026 judges (SIH26223) watching demos.

## Product Purpose

A local-first, secure edge-computing platform for disaster management. Nodes communicate peer-to-peer (libp2p over QUIC, mDNS discovery, optional E22 LoRa radio), synchronise signed incident records, and run local intelligence with no mandatory cloud dependence. Success: an operator can see the situation, trust the data and act on it when infrastructure is down.

## Positioning

Keeps working exactly when connectivity fails: signed append-only event log, explicit operator enrollment of peers, and a deterministic rule layer that cross-checks any model output and surfaces disagreements instead of silently correcting them.

## Operating Context

Low light, intermittent power and connectivity, operators under stress. The dashboard is a single screen: node header, tactical map, incidents (table/cards, create, details), peers/network panel, system status, node identity, intelligence (incident analysis, knowledge base, Ask SecureMesh / Ask AI drawer), bottom navigation, theme switch, ID privacy toggle.

## Capabilities and Constraints

- Offline-first: fonts and map assets bundled locally; no CDN requests.
- Features and layout base must stay the same during visual redesigns; options and behaviour are fixed.
- Light and dark themes both supported via ThemeSwitch; dark is the primary field look.
- Icons via lucide-react.

## Brand Commitments

Name: SecureMesh. App icon in app-icon.svg / src-tauri/icons.

Visual direction (2026-12-16, round 5; Apple system look and Codex edits read as generic): "Triage tags", after START triage tags. White tag stock on clipboard grey by day, charcoal and graphite by night; ink-black primary actions; severity colour (green low, yellow medium, orange high, red critical) appears only on perforated tag stubs and on map markers drawn as small tags. Archivo variable (condensed heavy for titles and counts), Geist Mono for IDs, coordinates and times, Phosphor icons. Map-first: a labelled sidebar at 1080px and wider (bottom dock on phones), a perforated stat strip whose tiles open their tab, the map, and recent incident tags beside it. Signature motion: tags clip on in a stagger, and hovering a tag shifts its stub to open the perforation. No gradients, glows, eyebrow labels or bounce easing. Audience for this pass: hackathon judges. Prototype, not production; confidential computing is designed but not implemented, so the UI must not claim it.

## Evidence on Hand

Real incident/peer data comes from the Tauri backend over IPC; no testimonials or benchmarks to show.

## Product Principles

1. Trust is visible: signatures, enrollment and review states are never hidden.
2. Calm under pressure: the screen must scan in seconds in low light.
3. The machine shows its work: AI output is explained and cross-checked, never presented as fact.
4. Works with nothing: no dependency on network, cloud or external assets.

## Accessibility & Inclusion

Long-shift, low-light use: readable contrast in both themes, honour prefers-reduced-motion, keyboard-operable controls.
