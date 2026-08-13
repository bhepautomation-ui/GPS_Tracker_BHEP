---
title: Create Map Basic Setup — 2026-08-13
type: session
date: 2026-08-13
phase: 17
tags: [phase-17, dashboard, workspace, create-map]
---

# Create Map Basic Setup — 2026-08-13

## Scope

- Detailed the post-login `+ Create Map` page as a RACEMAP-inspired Basic setup screen.
- Direct RACEMAP admin URL was not publicly readable through the browsing tool, so implementation used accessible RACEMAP documentation as the source pattern.

## Sources

- RACEMAP Quick start guide: event setup includes name, location, sport, start/end time, logo upload, and track upload.
- RACEMAP Event details: visualization/details settings include website, contact phone, description, contact email, custom link/registration, and technical support email.
- RACEMAP Map settings: tracks can be uploaded as GPX/KML/GeoJSON or drawn manually; Route Studio remains the local implementation foundation.

## Implementation

- `Create Map` now opens a Basic event setup page with:
  - Setup section navigation: Basic, Map & track, Event details, Registration, Route Studio.
  - Event form: name, location, sport, timezone, start/end, website, contact email, phone, support email, description, registration URL.
  - Logo and track file inputs with demo filename state.
  - Right-side event preview and setup checklist.
  - Existing `RouteStudio` preserved below the Basic setup.
- Demo save is local UI state only; no Supabase/auth/backend persistence was added.

## Verification

- Dashboard `npm run check`: PASS, 71 tests; existing non-blocking Fast Refresh warning remains in `AccessPage.tsx`.
- Dashboard `npm run build`: PASS.
- Graphify sync: sandboxed run failed with `Operation not permitted`; escalated `graphify update .` succeeded with 2,204 nodes, 3,709 edges, and 186 communities.

## Chrome Logged-In Reference Pass

- User installed/enabled Chrome extension and logged in to RACEMAP directly; no password or browser storage was inspected.
- Inspected `https://racemap.com/admin/events/6a7c70c26067e925feadbc76/basic` after login.
- Observed actual Basic page structure:
  - Top app nav and secondary event bar with event logo, `Untitled`, `UPCOMING`, `TRIAL`, saved time, base price, help/search, Preview, and Pay now.
  - Left setup rail grouped as Essentials, Available, and Expert.
  - Basic page content: centered intro, QR/key link card, `Provide event information` card with Name, Location, Sport, Eventtimes, `Upload event logo`, `Add tracks, POIs and Splits`, Checkout, and Add-Ons.
  - Add-ons visible in Basic: Tracker Rental, Leaderboard, Sponsor Logo, Data API, Passcode & Keys.
- Refined `Create Map` to match that structure more closely and removed the earlier contact/registration-heavy Basic layout from the primary page.
- Verification after refinement: dashboard `npm run check` PASS with 71 tests; dashboard `npm run build` PASS.
- Graphify sync after refinement: sandboxed run failed with `Operation not permitted`; escalated `graphify update .` succeeded; final run reported 2,207 nodes, 3,715 edges, and 174 communities.

## Status

Phase 17 remains IN PROGRESS. This is a frontend workspace refinement only.
