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

Visual direction (2026-12-16; "Monochrome premium" read as too plain and "Midnight + aurora" as too blue): Apple system look with a "Command center" layout. Apple's system palette (true black / grouped grey grounds, grey elevated surfaces, flat system blue as the only accent, Apple's green/yellow/orange/red for meaning), no gradients or glows, a translucent nav bar with a hairline separator, a tinted Ask AI capsule and a segmented theme control. Inter stands in for SF Pro, which cannot ship on Windows. At 1200px and wider, a left rail replaces the bottom dock, the map is the hero with floating glass stat tiles, and incidents sit in a right panel; narrower windows keep the bottom dock. Inter + Geist Mono, Phosphor icons, a pointer spotlight on cards and view-transition motion. Craft bar: Linear, Vercel, Raycast/Arc, Grafana/Datadog. Prototype, not production; confidential computing is designed but not implemented, so the UI must not claim it.

## Evidence on Hand

Real incident/peer data comes from the Tauri backend over IPC; no testimonials or benchmarks to show.

## Product Principles

1. Trust is visible: signatures, enrollment and review states are never hidden.
2. Calm under pressure: the screen must scan in seconds in low light.
3. The machine shows its work: AI output is explained and cross-checked, never presented as fact.
4. Works with nothing: no dependency on network, cloud or external assets.

## Accessibility & Inclusion

Long-shift, low-light use: readable contrast in both themes, honour prefers-reduced-motion, keyboard-operable controls.
