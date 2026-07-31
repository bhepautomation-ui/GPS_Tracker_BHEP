---
title: Demo Experience Design — Landing, Surfaces & Rich Tracking
type: design
status: APPROVED BY USER
date: 2026-07-31
related: [CR-004-demo-experience, Phase-17-Development, Current-State]
---

# Demo Experience Design — Landing, Surfaces & Rich Tracking

> Brainstorm output, approved by user 2026-07-31. Goal: a clickable, polished **stakeholder demo**
> where the landing page and features are experienced incrementally. Simulated data is acceptable;
> production backend is out of scope for this track.

## 1. Locked decisions

| Decision | Choice | Rationale |
|---|---|---|
| Driver | Stakeholder demo | Impressive, clickable, simulated data OK — not production backend. |
| Demo journey | Landing → Signup/Login → Race Control → Public map → Participant (phone frame) | Field-staff mobile out of scope (YAGNI for this demo). |
| Auth | Convincing **façade** | Full-looking login/signup (validation, loading, transitions); any input proceeds. No auth backend. |
| Participant view | **Phone frame inside web** (`/participant`) | Always runs on a laptop/presentation screen; no device/Expo fragility; shares the same simulation. |
| Detail card + elevation + leaderboard | Used in **both** Public map and Race Control | One component, one data source, consistent everywhere. |
| Scenario | **Generic fictional ultra event** | Neutral names/locations/CPs; credible without showing a real event. Replaces Jakarta UCC sim. |

## 2. Guiding principle — "one simulation brain"

Every surface reads from **one shared `SimulationEngine`** instance in the browser. The engine
already exposes `subscribe()`, `triggerIncident('emergency', id)`, `transitionAlert()`, `getFrame()`,
and is a **pure function of `virtualTime` + scenario + incidents**. We keep it pure.

The enabling structural change: replace `<a href>` hard-reload routing with **`history.pushState`
navigation + one root view state**, so the whole demo is a single SPA. This keeps one engine alive
across the entire journey and makes cross-surface effects real-time and free.

```
<DemoRoot>                          // 1 engine, created once, pushState router
  ├─ Landing / Access(login,signup) // façade, switch view → dashboard
  ├─ RaceControl  → subscribe(engine)
  ├─ PublicMap    → subscribe(engine)   // demo view derived from same frame
  └─ ParticipantFrame → subscribe(engine)   // phone bezel
```

**Wow round-trip:** Emergency pressed in the participant phone frame →
`engine.triggerIncident('emergency', id)` → alert lights up in Race Control **and** the same
position moves on the public map. All local, all real-time.

**Alternative considered:** keep hard reloads and present the participant effect as a panel inside
Race Control (no cross-tab sync). Rejected — SPA is smoother for stakeholders and unlocks all
surfaces in sync.

## 3. Data provenance (honest "simulated")

Most rich fields **derive purely** from the frame + route geometry + virtual time. A small set is
external and **faked deterministically** (seeded), plausible for a demo, swappable for real APIs
later without touching components.

| Source | Fields |
|---|---|
| **Pure derivation** | rank & %, Distance On Track / To Go (km + %), DTF, dist-to-leader / next, Next CP + distance + ETA, ETA total, Current/AVG/AVG-Moving/AVG-Route speed, Moving/Idle/Total time (+%), Seen/Last report, Ascent, per-CP arrival/segment/rank. |
| **Static scenario metadata** | Start #, team/participant name, device model (e.g. "Queclink FMC"), category (Solo/Pairs/Crew). |
| **Faked deterministic (seeded)** | Weather (temp, condition, wind), sunset, **elevation profile**. |
| **Direct** | Battery, coordinates → Google Maps link. |

Design rule: **engine stays pure; all richness lives in a derivation module.** Even the map trail
("Track: Show/Hide") is *derived*, not stored — sample positions at `virtualTime − k·Δt` (safe
because `getFrame` is pure over virtual time). **Zero new engine state → no hidden regression.**

## 4. Rich detail card (both surfaces)

Clicking a participant marker opens `TrackerDetailCard` (replaces the current thin
`TrackerDetailPanel`). Modeled on the user's ultra-tracker reference:

- Header: rank + team name (link), Start #, device, Seen + Google Maps link.
- Next CP + distance + ETA.
- Distances: On Track (km + %), To Go (km + %), Daily AVG.
- Speeds: Speed On Track, AVG Moving, AVG Route. ETA total.
- Times: Moving (+%), Stopped (+%), Total.
- Weather block: temp + condition, wind, sunset.
- Battery. **Track: Show/Hide** toggle (draws derived trail).

All values from `trackerDetail(frame, routes, id) → RichDetail` (pure, unit-tested).

## 5. Leaderboard — three layers

Built on the scenario foundation; rendered on both surfaces. Split so it can be felt incrementally.

- **Layer A — Core** (immediately impressive, all derived): Position, Start #, Name, Result,
  Current/AVG/AVG-Moving Speed, Distance km + %, DTF, Dist-to-leader, Dist-to-next, Moving/Idle/Total
  time, ETA, Altitude, Ascent, Checkpoints x/7, Battery, Last Report.
- **Layer B — Per-checkpoint segments:** grouped columns per named CP (arrival timestamp, Segment
  Time, Position with **↑/↓** rank movement between CPs). Highest wow, heaviest.
- **Layer C — Tools:** Solo / Pairs / Crew tabs, Compare checkboxes, Tags, Controls.

## 6. Scenario foundation (built first)

A generic fictional point-to-point ultra event:

- Point-to-point route (fictional geography), with **named fictional checkpoints** (7-CP structure:
  e.g. CP1…CP6 + Finish) each with a route distance.
- **Categories:** Solo / Pairs / Crew.
- **Participant/team metadata:** Start #, team name, device model.
- **Synthetic elevation profile** along the route (deterministic).

Once this exists, the detail card, elevation chart, and leaderboard are all just *views* over it.

## 7. Shared components

- `TrackerDetailCard` — rich card; opened by clickable markers on both surfaces.
- `Leaderboard` — sortable ranking; row click → highlight + open card.
- `ElevationChart` — below the map; route profile + selected-participant marker.
- Map markers: clickable → card; trail toggle.
- `trackerDetail` / `leaderboardRows` / `checkpointSegments` — pure derivation modules.

## 8. Build order (each increment = something visible & testable)

| # | Increment | Felt on screen | Nature |
|---|---|---|---|
| 0 | SPA shell + one shared engine (pushState) | Navigate whole app, no reloads; Race Control still works | small plumbing / enabler |
| 1 | Auth façade | "Create account" → fill → land in Race Control (front door complete) | quick |
| 2 | Generic scenario foundation | Map shows new point-to-point route + named CPs + moving participants | foundation |
| 3 | Rich detail card (`trackerDetail` pure module) | Click a rider → full stats card (both surfaces) | **highest wow** |
| 4 | Elevation chart | Route profile + position marker under the map | visual |
| 5 | Leaderboard Core (Layer A) | Live ranking table, both surfaces | visual |
| 6 | Public map demo view | Spectator: BIB search, delayed positions, GPX — no backend | public slice |
| 7 | Participant phone frame | `/participant`; Emergency → alert appears in Race Control | **cross-view wow** |
| 8 | Leaderboard Layer B then C | Per-CP segments + ↑↓ arrows; compare/tabs | enrichment |

Foundations first (0→2), fast payoff (3→5), per-surface slices (6→7), enrichment (8). Work can stop
at any increment and the demo still holds together.

## 9. Testing (ponytail)

- Each derivation module (`trackerDetail`, `leaderboardRows`, `checkpointSegments`) gets **one unit
  test** per increment — pure functions, cheap to assert.
- Each new component gets one render test.
- Engine stays pure, so no hidden regressions; existing 30-test suite remains the regression floor.

## 10. Governance impact

This touches earlier phases — Phase 7 (IA/nav), Phase 9 (wireframe), Phase 13 (design system) — which
the user accepted. Tracked as **[[CR-004-demo-experience]]** so the change is explicit, not silent.
Backend-dependent items (real auth, live vendor ingestion, production data) remain out of this track.
