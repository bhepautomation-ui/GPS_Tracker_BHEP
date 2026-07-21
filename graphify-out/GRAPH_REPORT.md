# Graph Report - .  (2026-07-04)

## Corpus Check
- 146 files · ~49,488 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 293 nodes · 360 edges · 25 communities (19 shown, 6 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.83)
- Token cost: 0 input · 91,972 output

## Community Hubs (Navigation)
- [[_COMMUNITY_System Architecture & Backend|System Architecture & Backend]]
- [[_COMMUNITY_Race Logic & Participant Tracking|Race Logic & Participant Tracking]]
- [[_COMMUNITY_Telemetry Ingestion & Alerts|Telemetry Ingestion & Alerts]]
- [[_COMMUNITY_Dashboard Deps (ReactVite)|Dashboard Deps (React/Vite)]]
- [[_COMMUNITY_Chat, Safety & Geofencing|Chat, Safety & Geofencing]]
- [[_COMMUNITY_Mobile Config (Expo)|Mobile Config (Expo)]]
- [[_COMMUNITY_Dashboard TS Config|Dashboard TS Config]]
- [[_COMMUNITY_Admin Dashboard & Results Export|Admin Dashboard & Results Export]]
- [[_COMMUNITY_Ingestion Deps|Ingestion Deps]]
- [[_COMMUNITY_Mobile Deps (ExpoRN)|Mobile Deps (Expo/RN)]]
- [[_COMMUNITY_Ingestion TS Config|Ingestion TS Config]]
- [[_COMMUNITY_Event PRD & Route Config|Event PRD & Route Config]]
- [[_COMMUNITY_Dashboard Source (AppSupabase)|Dashboard Source (App/Supabase)]]
- [[_COMMUNITY_Ingestion Adapters & Server|Ingestion Adapters & Server]]
- [[_COMMUNITY_Shared Types|Shared Types]]
- [[_COMMUNITY_Shared Package Config|Shared Package Config]]
- [[_COMMUNITY_Mobile Source|Mobile Source]]
- [[_COMMUNITY_Mobile TS Config|Mobile TS Config]]
- [[_COMMUNITY_SessionStart Hook|SessionStart Hook]]
- [[_COMMUNITY_Stop Reminder Hook|Stop Reminder Hook]]
- [[_COMMUNITY_MCP Server Config|MCP Server Config]]
- [[_COMMUNITY_Graph Export Artifact|Graph Export Artifact]]
- [[_COMMUNITY_NMEA Protocol|NMEA Protocol]]

## God Nodes (most connected - your core abstractions)
1. `00-INDEX Knowledge Map` - 16 edges
2. `compilerOptions` - 15 edges
3. `Project Overview` - 14 edges
4. `Dashboard UI` - 13 edges
5. `Domain Glossary` - 12 edges
6. `Supabase Backend Component` - 12 edges
7. `compilerOptions` - 11 edges
8. `Mobile App` - 11 edges
9. `expo` - 10 edges
10. `Current State Snapshot` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Participant Metrics` --semantically_similar_to--> `Telemetry`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md
- `Flexible Protocol Adapter Architecture` --semantically_similar_to--> `Ingestion`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md
- `Obsidian + Graph Context System` --semantically_similar_to--> `Graphify (Knowledge Graph)`  [INFERRED] [semantically similar]
  CLAUDE.md → 2026-07-03-gps-tracking-event-prd.md
- `Real-time Tracking (5s update)` --semantically_similar_to--> `Real-time Tracking (Glossary)`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md
- `Geofencing / Radius Detection` --semantically_similar_to--> `Geofencing (Glossary)`  [INFERRED] [semantically similar]
  2026-07-03-gps-tracking-event-prd.md → knowledge/Glossary.md

## Hyperedges (group relationships)
- **Monorepo Apps Scaffold** — dashboard_dashboard_app, ingestion_ingestion_app, mobile_mobile_app_code, shared_shared_package [EXTRACTED 1.00]
- **Telemetry Ingestion & Alert Flow** — components_device_ingestion_adapter_device_ingestion_adapter, components_supabase_backend_location_update, architecture_supabase_realtime, components_dashboard_ui_dashboard_ui [INFERRED 0.85]
- **ADR-001 Supabase-centric Stack** — decisions_adr_001_tech_stack_mvp, components_supabase_backend_supabase_backend, components_dashboard_ui_leaflet_map, mobile_mobile_app_code [INFERRED 0.85]

## Communities (25 total, 6 thin omitted)

### Community 0 - "System Architecture & Backend"
Cohesion: 0.10
Nodes (42): System Architecture, Supabase Realtime (WebSocket), Project Working Contract (CLAUDE.md), Obsidian + Graph Context System, CLAUDE.md Project Contract, Sleek Dark Mode Design (Inter/Outfit), Dashboard UI, Leaflet.js Live Map (+34 more)

### Community 1 - "Race Logic & Participant Tracking"
Cohesion: 0.09
Nodes (27): Checkpoint Validation (GPS + Manual), DNF (Did Not Finish), DNS (Did Not Start), DQ (Disqualified), Expo / EAS Build, Freshness Status (fresh/delayed/stale/offline/critical), Physical GPS Tracker Device, Live/Provisional Leaderboard (+19 more)

### Community 2 - "Telemetry Ingestion & Alerts"
Cohesion: 0.11
Nodes (24): Emergency Button Flow, Telemetry Data Flow & Alert Logic, Timeline / Replay Mode, Adapter Pattern (Protocol Parser), Backfill / Backlog Handling Logic, Device Ingestion Adapter, BIB + PIN Authentication, Quick Help / Emergency Chat (+16 more)

### Community 3 - "Dashboard Deps (React/Vite)"
Cohesion: 0.09
Nodes (21): dependencies, leaflet, react, react-dom, @supabase/supabase-js, devDependencies, @types/leaflet, typescript (+13 more)

### Community 4 - "Chat, Safety & Geofencing"
Cohesion: 0.11
Nodes (20): Chat Message, Chat Thread, Checkpoint, Consent & Privacy, Cut-Off Time (COT), Data Retention (30 days), Event Contact, Finished (+12 more)

### Community 5 - "Mobile Config (Expo)"
Cohesion: 0.11
Nodes (18): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+10 more)

### Community 6 - "Dashboard TS Config"
Cohesion: 0.12
Nodes (16): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 7 - "Admin Dashboard & Results Export"
Cohesion: 0.12
Nodes (16): Admin/Operator Dashboard, Admin Event / Operator Dashboard, Result Export (CSV/Excel/PDF), Leaflet, MapLibre (Mobile Map), Netlify, Official Badge, Official PDF with Approval Block (+8 more)

### Community 8 - "Ingestion Deps"
Cohesion: 0.12
Nodes (15): dependencies, dotenv, @supabase/supabase-js, devDependencies, tsx, @types/node, typescript, name (+7 more)

### Community 9 - "Mobile Deps (Expo/RN)"
Cohesion: 0.13
Nodes (14): dependencies, expo, expo-status-bar, react, react-native, main, name, private (+6 more)

### Community 10 - "Ingestion TS Config"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, lib, module, moduleResolution, noEmit, resolveJsonModule, skipLibCheck (+4 more)

### Community 11 - "Event PRD & Route Config"
Cohesion: 0.17
Nodes (11): GPS Tracking Event PRD, Antasari Place (start-finish), Event Category, GPX Route Import, Graphify (Knowledge Graph), Jakarta UCC Event, Obsidian (Documentation), Route (+3 more)

### Community 12 - "Dashboard Source (App/Supabase)"
Cohesion: 0.29
Nodes (4): anonKey, isSupabaseConfigured, url, JAKARTA_UCC

### Community 13 - "Ingestion Adapters & Server"
Cohesion: 0.36
Nodes (5): jsonTestAdapter, NormalizedTelemetry, ProtocolAdapter, PORT, server

### Community 14 - "Shared Types"
Cohesion: 0.25
Nodes (7): AlertSeverity, AlertState, NormalizedTelemetry, QuickHelpKind, ResultStatus, TelemetryStatus, TrackerRole

### Community 15 - "Shared Package Config"
Cohesion: 0.29
Nodes (6): main, name, private, type, types, version

### Community 17 - "Mobile TS Config"
Cohesion: 0.50
Nodes (3): compilerOptions, strict, extends

## Knowledge Gaps
- **132 isolated node(s):** `allow`, `Antasari Place (start-finish)`, `Event Contact`, `WhatsApp Call Redirect`, `Share Current Location in Chat` (+127 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `operational_alert table` connect `Chat, Safety & Geofencing` to `System Architecture & Backend`, `Telemetry Ingestion & Alerts`, `Admin Dashboard & Results Export`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `Domain Glossary` connect `Telemetry Ingestion & Alerts` to `System Architecture & Backend`, `Chat, Safety & Geofencing`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `00-INDEX Knowledge Map` connect `System Architecture & Backend` to `Telemetry Ingestion & Alerts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `allow`, `Antasari Place (start-finish)`, `Event Contact` to the rest of the system?**
  _137 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `System Architecture & Backend` be split into smaller, more focused modules?**
  _Cohesion score 0.09988385598141696 - nodes in this community are weakly interconnected._
- **Should `Race Logic & Participant Tracking` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._
- **Should `Telemetry Ingestion & Alerts` be split into smaller, more focused modules?**
  _Cohesion score 0.10869565217391304 - nodes in this community are weakly interconnected._