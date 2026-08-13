---
title: App Review — 2026-08-12
type: session
date: 2026-08-12
phase: 17
tags: [review, phase-17, dashboard, mobile, ingestion]
---

# App Review — 2026-08-12

## Scope

- Reviewed current dirty worktree for dashboard, mobile, ingestion, Supabase migrations, and Product Builder state.
- Treated uncommitted files as user-owned changes.
- Baseline report: [[Full-Project-Review-2026-08-02]].

## Verification

- Dashboard `npm run check`: PASS, 13 files / 67 tests; one non-blocking Fast Refresh warning in `AccessPage.tsx`.
- Dashboard `npm run build`: PASS.
- Ingestion `npm run check`: PASS, typecheck only.
- Mobile `npm run check`: PASS, typecheck only.
- Mobile `npm run bundle:android`: PASS, Android export 688 modules / 2.3 MB.

## Findings

- Critical: role-aware authorization is still incomplete. `can_access_event()` ignores `assignment_role`, while broad `for all` policies still allow any event-assigned staff to access sensitive event tables directly.
- Critical: web auth remains a demo facade. `/login`, `/signup`, and `/organizer` do not create/verify real Supabase staff sessions or protect `/dashboard` with a route guard.
- High: participant mobile profile still shows hardcoded identity (`Rina Putri · BIB 101`) even when the active participant snapshot is absent or different.
- High: public tracking live mode is coupled to the Race Control source mode; `/public?event=...` falls back to demo unless `VITE_RACE_CONTROL_EVENT_ID` also makes the shared source live.
- Medium: ingestion remains production-thin: no automated parser/socket/auth/idempotency tests, no queue/backpressure, and pending TCP buffer is unbounded.
- Medium: new `RaceControl.tsx` is untracked and unused; `App.tsx` still owns a duplicate dashboard shell.
- Low: internal hash links handled by the SPA router update URL but do not perform scroll-to-section behavior.

## Improvements Since 2026-08-02

- Leaflet popup XSS issue appears fixed through `popupContent()` returning text-node DOM elements.
- Mobile home/route empty states no longer show fake progress/checkpoints before participant data is available.
- Dashboard test coverage increased to 67 tests.

## Status

Phase 17 remains IN PROGRESS and not release-ready. No phase transition performed.

## Navigation Rebaseline Implementation

- Implemented public navigation skeleton with four top-level items: Features, GPS Trackers, Live Events, and Sign up / Log in.
- Reused existing dashboard/demo surfaces instead of rebuilding: Race Control, PublicDemoMap, Leaderboard, Route Studio, participant registry, and device fleet remain active.
- Moved signed-in demo flow to `/workspace`; `/dashboard` remains a direct Race Control shortcut and `/organizer` remains a workspace alias.
- Added public `/trackers` catalog skeleton and `/events` event directory route.
- Organizer workspace now uses internal menu: Tracking Maps, Trackers, Supports, and + Create Map.
- Verification after implementation: dashboard `npm run check` PASS with 69 tests and one existing Fast Refresh warning; dashboard `npm run build` PASS.
- Graphify sync: first sandboxed run failed with `Operation not permitted`; escalated `graphify update .` succeeded with 2,172 nodes, 3,664 edges, and 189 communities.

## Frontend Design Skill Added

- User installed Claude skill `creative-design/frontend-design`; local readable path found at `/Users/bayu/.claude/skills/frontend-design/SKILL.md`.
- Design intent recorded: use `frontend-design` on future frontend refinement so the app does not feel generic or AI-slop, while still respecting project constraints.
- Guardrail: `frontend-design` should improve distinctiveness, composition, typography, and visual polish, but remain subordinate to GPS Tracker BHEP brand rules, light operational readability, safety-first UX, and existing reusable app surfaces.
- Recommended use split:
  - Public site, GPS Trackers catalog, and Live Events directory can be more brand-forward and distinctive.
  - Organizer Workspace should stay utilitarian and scannable.
  - Race Control should remain map-first, restrained, and low-distraction.
- Graphify sync after this note: escalated `graphify update .` succeeded with 2,174 nodes, 3,666 edges, and 181 communities; output refreshed in `graphify-out/`.

## Post-Login Workspace Rebaseline

- Rebuilt `/workspace` Organizer surface as a RACEMAP-inspired operational workspace: horizontal top navigation, dense Tracking Maps list, event row actions, search/filter controls, usage sidebar, topographic-light background, user/avatar area, and vertical Get Help tab.
- Kept project-owned GPS Tracker/BHEP identity; the RACEMAP attachment was used only for layout hierarchy and interaction inspiration, not copied as brand/logo/assets.
- Reused existing features: `RaceControl` opens from each `Map` action inside workspace, `RouteStudio` remains behind `+ Create Map`, participant registry/device fleet remain under `Trackers > Management`, and `Message Template`/`Simcard`/`Support` remain polished placeholders.
- Updated smoke coverage for workspace top nav, Tracking Maps search/filter, embedded Race Control entry, Trackers submenu placeholders, registry/device fleet, and Route Studio.
- Verification after implementation: dashboard `npm run check` PASS with 71 tests and one existing Fast Refresh warning; dashboard `npm run build` PASS.
- Dev server for review: `http://127.0.0.1:5174/workspace` (Vite session started after sandbox port bind required escalation).
- Graphify sync after this implementation: sandboxed `graphify update .` failed with `Operation not permitted`; escalated run succeeded with 2,194 nodes, 3,700 edges, and 190 communities.
