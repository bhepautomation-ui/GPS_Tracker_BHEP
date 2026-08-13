---
title: FollowMyChallenge Rhino Cup Live Tabs Reference
type: session
date: 2026-08-13
tags: [phase-17, frontend-reference, live-events, public-map]
---

# FollowMyChallenge Rhino Cup Live Tabs Reference

## Source

- Read-only Chrome Computer Use inspection:
  `https://www.followmychallenge.com/live/rhino-cup-namibia-2026/`

## Observations

- Header:
  - Black top bar with green live dot, event title `Rhino Cup | Namibia | 7th August 2026`, and Follow My Challenge logo.
  - Secondary dark tab bar with icon + label tabs: `LIVE`, `WINDY`, `REPLAY`, `ANALYTICS`, `#PHOTO`.
  - `Leaderboard` exists in DOM as `href="#leaderboard"` but is hidden by event CSS: `a[href="#leaderboard"] { display:none!important; }`.

- Live:
  - Fullscreen map with participant pins, checkpoint pins (`Deadvlei CP1`, `Etosha CP2`, `Spitzkoppe CP3`, `FIN`), scale, right controls, details rail, bottom clock/status bar, participant visibility controls in details.

- Windy:
  - Map switches to Windy.com weather layer.
  - Weather layer keeps participant pins over a blue/green wind map.
  - Animated wind streaks, Windy logo at top center, `Change Layer` pill at top right, zoom controls, and a play/timeline control along the bottom.

- Replay:
  - Map switches to replay mode with a left grey control sidebar.
  - Sidebar groups: `Global Controls`, `Status Controls`, `Tag Filters`, `Group Controls`, `Participants`.
  - Replay controller appears bottom center with timeline slider, play button, and speed/control button.
  - Map remains visible with checkpoint pins.

- Analytics:
  - Full dashboard page, not map overlay.
  - Header: `Analytics Dashboard`, subtitle `Take a deep dive into the data behind the dots.`
  - Top right controls: `Jump to` and `Group`.
  - Main card `Participants Overview` with three donut charts:
    `DNS/DNF/DSQ/Active/Finished`, `Moving vs Idle`, `Per Group`.
  - Below: `Recent Progress`, `Last 6 hours - Top 10 by Distance`, with table columns such as `Name`, `Start No.`, `Group`, `Current Position`, `Distance (6H)`, `Dist Behind (6H)`, `Avg Speed (6H)`, `Total Distance`.

- #Photo:
  - Full-page embedded Instagram/social feed.
  - Masonry/grid of large square/rectangular photo tiles.
  - Tiles include Instagram-style media icons and captions/like/comment metadata in DOM.
  - `Load more` appears in page text.

## Implementation Implication

- BHEP public live event should treat `Windy` and `Replay` as map modes, not small overlay cards.
- `Analytics` should become a full dashboard surface within the live event frame.
- `#Photo` should become a full feed/grid surface.
- `Leaderboard` should be conditional per event. If enabled, it can sit as its own tab; Rhino Cup reference hides it for this event.
