# Graph Report - .  (2026-07-22)

## Corpus Check
- 19 files · ~57,383 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 336 nodes · 413 edges · 34 communities (23 shown, 11 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.83)
- Token cost: 95,530 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Architecture & Docs Hub|Architecture & Docs Hub]]
- [[_COMMUNITY_Mobile, Chat & Device|Mobile, Chat & Device]]
- [[_COMMUNITY_Race Rules & Results|Race Rules & Results]]
- [[_COMMUNITY_Dashboard Dependencies|Dashboard Dependencies]]
- [[_COMMUNITY_Mobile App Config|Mobile App Config]]
- [[_COMMUNITY_TS Config (dashboard)|TS Config (dashboard)]]
- [[_COMMUNITY_Dashboard & Export|Dashboard & Export]]
- [[_COMMUNITY_Ingestion Dependencies|Ingestion Dependencies]]
- [[_COMMUNITY_Participant Metrics & Ranking|Participant Metrics & Ranking]]
- [[_COMMUNITY_RLS & Vertical Slice|RLS & Vertical Slice]]
- [[_COMMUNITY_Mobile Dependencies|Mobile Dependencies]]
- [[_COMMUNITY_TS Config (shared)|TS Config (shared)]]
- [[_COMMUNITY_Event & Route Domain|Event & Route Domain]]
- [[_COMMUNITY_Dashboard Source (AppSupabase)|Dashboard Source (App/Supabase)]]
- [[_COMMUNITY_Ingestion Adapters|Ingestion Adapters]]
- [[_COMMUNITY_Shared Domain Types|Shared Domain Types]]
- [[_COMMUNITY_GPS Simulator Script|GPS Simulator Script]]
- [[_COMMUNITY_Claude Settings (ponytail)|Claude Settings (ponytail)]]
- [[_COMMUNITY_Shared Package Config|Shared Package Config]]
- [[_COMMUNITY_Demo Dashboard Plan|Demo Dashboard Plan]]
- [[_COMMUNITY_Mobile App Source|Mobile App Source]]
- [[_COMMUNITY_TS Base Config|TS Base Config]]
- [[_COMMUNITY_Session-Start Hook|Session-Start Hook]]
- [[_COMMUNITY_MCP Server Config|MCP Server Config]]
- [[_COMMUNITY_Graph Output Data|Graph Output Data]]
- [[_COMMUNITY_Stop-Reminder Hook|Stop-Reminder Hook]]
- [[_COMMUNITY_NMEA Protocol|NMEA Protocol]]
- [[_COMMUNITY_Claude Ponytail Settings|Claude Ponytail Settings]]
- [[_COMMUNITY_Auto-DNS Cron Fn|Auto-DNS Cron Fn]]
- [[_COMMUNITY_is_staff RLS Helper|is_staff RLS Helper]]
- [[_COMMUNITY_current_app_role Helper|current_app_role Helper]]
- [[_COMMUNITY_GitHub Publish Session|GitHub Publish Session]]

## God Nodes (most connected - your core abstractions)
1. `00-INDEX Knowledge Map` - 16 edges
2. `Current State Snapshot` - 16 edges
3. `compilerOptions` - 15 edges
4. `Project Overview` - 14 edges
5. `Dashboard UI` - 13 edges
6. `Domain Glossary` - 12 edges
7. `Supabase Backend Component` - 12 edges
8. `compilerOptions` - 11 edges
9. `Mobile App` - 11 edges
10. `expo` - 10 edges

## Surprising Connections (you probably didn't know these)
- `simulate.mjs demo GPS driver` --semantically_similar_to--> `Simulation Engine (deterministic in-browser)`  [INFERRED] [semantically similar]
  apps/ingestion/scripts/simulate.mjs → docs/superpowers/specs/2026-07-21-internal-simulation-dashboard-design.md
- `Flexible Protocol Adapter Architecture` --semantically_similar_to--> `Ingestion`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md
- `Obsidian + Graph Context System` --semantically_similar_to--> `Graphify (Knowledge Graph)`  [INFERRED] [semantically similar]
  CLAUDE.md → 2026-07-03-gps-tracking-event-prd.md
- `Participant Metrics` --semantically_similar_to--> `Telemetry`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md
- `Real-time Tracking (5s update)` --semantically_similar_to--> `Real-time Tracking (Glossary)`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md

## Hyperedges (group relationships)
- **Vertical Slice Realtime (seed to dashboard)** — supabase_seed, scripts_simulate, src_app, migrations_0003_rls_policies [EXTRACTED 0.75]
- **RLS Auth Model (ADR-002 realized in 0003)** — decisions_adr_002_rls_auth_model, migrations_0003_rls_policies, migrations_0003_rls_policies_demo_anon_read [EXTRACTED 0.75]

## Communities (34 total, 11 thin omitted)

### Community 0 - "Architecture & Docs Hub"
Cohesion: 0.10
Nodes (44): System Architecture, Supabase Realtime (WebSocket), Project Working Contract (CLAUDE.md), Obsidian + Graph Context System, CLAUDE.md Project Contract, Sleek Dark Mode Design (Inter/Outfit), Dashboard UI, Leaflet.js Live Map (+36 more)

### Community 1 - "Mobile, Chat & Device"
Cohesion: 0.08
Nodes (28): Chat Message, Chat Thread, Consent & Privacy, Data Retention (30 days), Expo / EAS Build, Event Contact, Freshness Status (fresh/delayed/stale/offline/critical), Physical GPS Tracker Device (+20 more)

### Community 2 - "Race Rules & Results"
Cohesion: 0.09
Nodes (25): Checkpoint, Checkpoint Validation (GPS + Manual), Cut-Off Time (COT), DNF (Did Not Finish), DNS (Did Not Start), DQ (Disqualified), Finished, Geofencing / Radius Detection (+17 more)

### Community 3 - "Dashboard Dependencies"
Cohesion: 0.09
Nodes (21): dependencies, leaflet, react, react-dom, @supabase/supabase-js, devDependencies, @types/leaflet, typescript (+13 more)

### Community 4 - "Mobile App Config"
Cohesion: 0.11
Nodes (18): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+10 more)

### Community 5 - "TS Config (dashboard)"
Cohesion: 0.12
Nodes (16): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 6 - "Dashboard & Export"
Cohesion: 0.12
Nodes (16): Admin/Operator Dashboard, Admin Event / Operator Dashboard, Result Export (CSV/Excel/PDF), Leaflet, MapLibre (Mobile Map), Netlify, Official Badge, Official PDF with Approval Block (+8 more)

### Community 7 - "Ingestion Dependencies"
Cohesion: 0.12
Nodes (15): dependencies, dotenv, @supabase/supabase-js, devDependencies, tsx, @types/node, typescript, name (+7 more)

### Community 8 - "Participant Metrics & Ranking"
Cohesion: 0.16
Nodes (16): Participant Metrics, Backfill / Backlog Handling Logic, BIB + PIN Authentication, Ranking & Result Status Logic, Backlog / Buffer Location (Backfill), BIB / Participant Number, Cut-Off Time (COT), Did Not Finish (DNF) (+8 more)

### Community 9 - "RLS & Vertical Slice"
Cohesion: 0.20
Nodes (16): ADR-002 Model RLS & Auth, Device Ingestion Adapter, @gps/ingestion package.json, 00-INDEX Peta Pengetahuan, Migration 0003 RLS Policies, apply_participant_progress() trigger fn, Demo anon read-only policy (vertical slice), simulate.mjs demo GPS driver (+8 more)

### Community 10 - "Mobile Dependencies"
Cohesion: 0.13
Nodes (14): dependencies, expo, expo-status-bar, react, react-native, main, name, private (+6 more)

### Community 11 - "TS Config (shared)"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, lib, module, moduleResolution, noEmit, resolveJsonModule, skipLibCheck (+4 more)

### Community 12 - "Event & Route Domain"
Cohesion: 0.17
Nodes (11): GPS Tracking Event PRD, Antasari Place (start-finish), Event Category, GPX Route Import, Graphify (Knowledge Graph), Jakarta UCC Event, Obsidian (Documentation), Route (+3 more)

### Community 13 - "Dashboard Source (App/Supabase)"
Cohesion: 0.25
Nodes (5): anonKey, isSupabaseConfigured, url, JAKARTA_UCC, Row

### Community 14 - "Ingestion Adapters"
Cohesion: 0.36
Nodes (5): jsonTestAdapter, NormalizedTelemetry, ProtocolAdapter, PORT, server

### Community 15 - "Shared Domain Types"
Cohesion: 0.25
Nodes (7): AlertSeverity, AlertState, NormalizedTelemetry, QuickHelpKind, ResultStatus, TelemetryStatus, TrackerRole

### Community 16 - "GPS Simulator Script"
Cohesion: 0.25
Nodes (7): DEVICES, END, INTERVAL, PORT, sock, START, STEPS

### Community 17 - "Claude Settings (ponytail)"
Cohesion: 0.29
Nodes (6): enabledPlugins, ponytail@ponytail, extraKnownMarketplaces, ponytail, repo, source

### Community 18 - "Shared Package Config"
Cohesion: 0.29
Nodes (6): main, name, private, type, types, version

### Community 19 - "Demo Dashboard Plan"
Cohesion: 0.53
Nodes (6): Implementation Plan — Demo Internal Dashboard, Sesi: Desain Demo Dashboard Simulasi, Sesi: Rencana Implementasi Demo Dashboard, Simulation Engine (deterministic in-browser), Desain Demo Internal Dashboard Simulasi GPS, TrackerDataSource abstraction

### Community 21 - "TS Base Config"
Cohesion: 0.50
Nodes (3): compilerOptions, strict, extends

## Knowledge Gaps
- **150 isolated node(s):** `allow`, `Antasari Place (start-finish)`, `Event Contact`, `WhatsApp Call Redirect`, `Share Current Location in Chat` (+145 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Current State Snapshot` connect `Architecture & Docs Hub` to `RLS & Vertical Slice`, `Demo Dashboard Plan`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `Project Overview` connect `Architecture & Docs Hub` to `Participant Metrics & Ranking`, `Race Rules & Results`, `Dashboard & Export`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Why does `00-INDEX Knowledge Map` connect `Architecture & Docs Hub` to `Participant Metrics & Ranking`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `allow`, `Antasari Place (start-finish)`, `Event Contact` to the rest of the system?**
  _155 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Architecture & Docs Hub` be split into smaller, more focused modules?**
  _Cohesion score 0.09725158562367865 - nodes in this community are weakly interconnected._
- **Should `Mobile, Chat & Device` be split into smaller, more focused modules?**
  _Cohesion score 0.082010582010582 - nodes in this community are weakly interconnected._
- **Should `Race Rules & Results` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._