# GPS Tracker BHEP — Brand Guidelines v1.0

> Status: working identity for the internal product demo. This document is the brand source of truth
> for product UI, product copy, and future marketing material until a final commercial name and logo
> are approved.

## Quick Reference

| Item | Decision |
|---|---|
| Working brand | GPS Tracker BHEP |
| Brand promise | **Live position. Clear decisions.** |
| Primary / CTA accent | #B42318 — Signal Red (`--accent`) |
| Ink | #171717 — Event Black (`--text`) |
| Neutral support | #5C626B — Graphite (`--text-dim`) |
| Typeface | Inter, system sans-serif fallback |
| Voice | Calm, precise, encouraging |
| Mode | Light-first; no dark-mode or “AI glow” visual language for this product |

> **Source of truth.** This document plus `apps/dashboard/src/styles/tokens.css` (where `--accent`
> is Signal Red) define the palette. The auto-generated `design-system/gps-tracker-bhep/MASTER.md`
> (orange/green defaults) is **superseded** by this document. Map components read the accent via
> `lib/theme.ts` (`accentColor()`) so Leaflet routes/markers stay on `--accent` — the earlier teal
> hardcode drift is resolved.

## 1. Brand Foundation

### Purpose

GPS Tracker BHEP makes live endurance-event operations easier to understand and safer to run.

### Mission

We give event teams, participants, and spectators a clear view of live event progress so they can make
confident, timely decisions.

### Vision

Endurance events where every person, route, and response is visible to the people who need it—without
sacrificing privacy or clarity.

### Positioning

GPS Tracker BHEP is the live event tracking platform for endurance-event organisers who need a clear,
privacy-aware view of participants, routes, and incidents. Unlike a generic GPS map, it connects a
public event experience with a focused Race Control workspace and an explicit safety response flow.

### Brand promise and proof

| Promise | Proof in the product |
|---|---|
| Live position | GPS locations, freshness, route progress, and public tracking views. |
| Clear decisions | A map-first Race Control surface, visible alert severity, and simulation controls. |
| Safer events | Emergency/off-route handling and role-scoped operational access. |
| Respectful visibility | Public positions are delayed, rounded, and governed by event policy. |

## 2. Messaging Architecture

### Primary message

**Live position. Clear decisions.**

### Supporting messages

| Audience | Need | Message | Preferred CTA |
|---|---|---|---|
| Event organiser | Coordinate a moving event with confidence | One clear operational view for people, routes, and incidents. | Explore Race Control |
| Field operator | Know what needs attention now | See live exceptions in context and respond with an accountable workflow. | View the demo |
| Participant | Feel informed and protected | Your route, progress, and help options are easy to understand. | Join an event |
| Spectator | Follow an event without invading privacy | See the event story through a privacy-protected live map. | Explore live events |

### Elevator pitch

**10 seconds:** GPS Tracker BHEP gives endurance events a clear live view of progress and safety.

**30 seconds:** GPS Tracker BHEP brings participant positions, routes, checkpoints, and incidents into
one calm, map-first workspace. Event teams get Race Control; participants and spectators get the right
level of visibility, protected by clear privacy rules.

### Language rules

- User-facing product copy is English. Internal documentation may remain Indonesian.
- Prefer short, direct sentences: “Open the live map”, not “Proceed to access the mapping interface”.
- State what the system knows and does not know. Use “Last updated 2 min ago”, not “Live” when data is
  delayed.
- Use **participant**, **organiser**, **Race Control**, **live map**, **event**, and **alert** consistently.
- Avoid vague AI language: “smart”, “magic”, “seamless”, “revolutionary”, “next-generation”, and
  unsupported safety claims.
- Never describe a simulated feature as live or a privacy-protected map as real-time if it is delayed.

### Forbidden Phrases

- “magic”
- “revolutionary”
- “next-generation”
- “smart safety”
- “seamless tracking”

## 3. Voice and Tone

### Brand Personality

| Trait | We are | We are not | Example |
|---|---|---|---|
| **Calm** | Assured under operational pressure | Alarmist or dramatic | “Medical alert needs attention.” |
| **Precise** | Specific about time, state, and next action | Vague or hype-led | “Location updated 2 minutes ago.” |
| **Encouraging** | Human and event-positive | Casual to the point of ambiguity | “You are on course for Checkpoint 3.” |
| **Respectful** | Clear about privacy and consent | Surveillance-oriented | “Public positions are delayed to protect privacy.” |

### Core Attributes

| Attribute | Meaning |
|---|---|
| **Map-first clarity** | Geographic context is the primary way users understand an event. |
| **Operational trust** | Every material status has a clear source, time, and meaning. |
| **Human safety** | Information helps teams respond without exaggerating system capability. |

### Tone by context

| Context | Tone | Example |
|---|---|---|
| Landing page | Confident, inviting | “Follow every moment. Live on the map.” |
| Race Control alert | Direct, action-led | “Off-route alert — review participant location.” |
| Empty state | Helpful, neutral | “No participants match these filters.” |
| Error state | Clear and recoverable | “We could not load the public map. Try again shortly.” |
| Safety/privacy notice | Plain, factual | “Positions are delayed and rounded to protect participant privacy.” |

## 4. Visual Identity

### Visual principle

**Clear route, calm control.** Interfaces prioritise legible information, geographic context, and one
obvious next action. The product is light-first: white surfaces, black text, Signal Red for navigation
and primary actions, and a restrained graphite-gray system for supporting information.

### Primary Colors

| Name | Hex | Usage |
|---|---:|---|
| Signal Red | #B42318 | Primary CTAs, key navigation, route emphasis, and brand highlights. |
| Signal Red Dark | #8F1C13 | Hover/active primary action and accessible red text. |
| Signal Red Light | #FDEBEA | Red-tinted information surface. |

### Ink and Neutrals

| Name | Hex | Usage |
|---|---:|---|
| Event Black | #171717 | Headings, hero depth, and high-emphasis information. |
| Charcoal | #2D2F33 | Supporting dark surface and control text. |
| Graphite | #5C626B | Secondary controls and supporting text (`--text-dim`). |
| Graphite Dark | #3E434A | Accessible gray text and active secondary state. |
| Graphite Light | #E7E9EC | Quiet support surface and map UI. |
| Steel Gray | #C9CDD2 | Borders and inactive controls. |

Signal Red is the only brand accent — graphite tones are neutral support, never a second CTA colour.

### Neutral and semantic palette

| Name | Hex | Usage |
|---|---:|---|
| Canvas | #F7F7F7 | Main page background. |
| Surface | #FFFFFF | Cards, panels, navigation. |
| Surface Quiet | #F1F2F3 | Inputs and secondary surfaces. |
| Text | #171717 | Default body and heading text. |
| Text Muted | #5C626B | Supporting text; never for small, low-contrast critical copy. |
| Border | #D9DDE1 | Dividers and component boundaries. |
| Success | #16803C | Confirmed success/freshness, always with a label. |
| Warning | #AD6508 | Requires attention, always with a label. |
| Critical | #C93D38 | Emergency/critical alert, always with an icon or text. |

### Accessibility rules

- Normal text must meet WCAG AA 4.5:1 contrast; large text must meet 3:1 minimum.
- Default paragraph size is 16px minimum on mobile. Marketing/support copy is 18–19px on desktop.
- Colour never communicates tracker, alert, or event state on its own: pair it with text, shape, or
  icon.
- Interactive targets are at least 44×44px and receive a visible focus outline.

## 5. Typography

### Font Stack

```css
--font-heading: 'Inter', ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
--font-body: 'Inter', ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, "SFMono-Regular", Menlo, monospace;
```

| Role | Weight | Desktop | Mobile | Line height |
|---|---:|---:|---:|---:|
| Display / marketing H1 | 700 | 56–68px | 40–48px | 1.05–1.1 |
| H2 | 700 | 36–46px | 30–34px | 1.15 |
| H3 | 700 | 20–24px | 20–22px | 1.2 |
| Body large | 500 | 18–19px | 16px | 1.6–1.65 |
| Body | 400 | 16px | 16px | 1.5–1.6 |
| UI label | 700 | 12–14px | 12–14px | 1.3 |
| Operational number | 700 | context-specific | context-specific | 1.1; tabular figures |

## 6. Logo and Iconography

### Current status

The current in-product mark (satellite/route symbol plus “GPS Tracker BHEP”) is a **provisional UI
wordmark**, not an approved final commercial logo. Do not create derivative logo assets until the final
name and legal ownership are confirmed.

### Provisional usage rules

- Use the horizontal wordmark in product navigation and footer only.
- Use the existing 24px outline icon as a UI mark; do not recolour, stretch, rotate, or apply a gradient.
- Preserve clear space equal to the mark height. Use at least 120px width for a full wordmark in web
  header contexts and 24px for the icon only.
- On white use Event Black text with Signal Red mark; on Signal Red or Event Black use an all-white
  reversed version.

### Icons

- Use the existing Lucide-style outline family only, on a 24px grid with a consistent 1.5–2px stroke.
- Do not use emoji as functional icons.

## 7. Imagery and Maps

- Prefer daylight, documentary-style event photography: participants, marshals, routes, terrain, and
  equipment in a real event context. Avoid posed “corporate tech” imagery.
- Use bright, natural colour treatment; overlays may use Event Black or Signal Red at sufficient
  contrast, never a default black/dark-mode treatment.
- Use synthetic map artwork until BHEP owns or licenses appropriate photography/map captures.
- Any real event image needs source, licence/consent, creator credit where required, and an asset owner.
- Maps prioritise route, participant state, and readable controls over decorative terrain detail.

## 8. Component Direction

| Element | Rule |
|---|---|
| Primary CTA | Signal Red background, white label, clear action verb. |
| Secondary CTA | White or transparent surface with an accessible Event Black/white border. |
| Cards | White surface, restrained border, subtle shadow only when separation is needed. |
| Hero | Signal Red-to-Event Black tonal field, white copy, no neon/glass effect. |
| Live state | Signal Red dot plus the word “Live” or specific freshness/status. |
| Critical state | Critical red with a direct label and a recognisable alert icon. |
| Public map | Landing-level clarity, event-first hierarchy, visible privacy notice. |
| Race Control | Data-dense but calm; map remains primary context. |

## 9. Asset Governance

- Proposed location: `assets/brand/` with `logos/`, `photography/`, `illustrations/`, and `templates/`.
- Use names: `bhep-{asset-type}-{subject}-{variant}-v{major}.{ext}`.
- Each image requires a lightweight manifest entry with source, licence/consent, owner, and approval date.
- No third-party logos, screenshots, map tiles, or event photography may be shipped as brand assets
  without permission and attribution requirements being recorded.

## 10. Brand Approval Checklist

Before a UI, landing section, social asset, or document is approved, confirm:

- The primary message supports “Live position. Clear decisions.”
- Copy is English, direct, and does not overclaim live/safety capability.
- Palette, typography, icon family, and component direction follow this document.
- Text contrast, focus states, target size, and status labels meet accessibility requirements.
- Imagery is licensed/consented and has a recorded source.
- Public tracking references delay, rounding, and event policy when relevant.

## Open Brand Decisions

1. Final commercial name and legal availability of “GPS Tracker BHEP”.
2. Final logo system, favicon, and export files.
3. Photography art direction and licensed asset library.
4. Organiser pricing/packaging language once commercial scope is approved.
