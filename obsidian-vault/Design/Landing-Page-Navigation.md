---
title: Landing Page Navigation
type: design-specification
status: IMPLEMENTED
language: English UI
source: CR-002; UI/UX Pro Max
---

# Landing Page Navigation

Landing navigation orients a new visitor, demonstrates the product, and routes them to the correct
surface. It must not expose internal event-management modules before authentication.

| Menu | Destination | Audience | Purpose |
|---|---|---|---|
| GPS Tracker BHEP | `/` | All | Return to landing page. |
| Features | `#overview` | All | Product promise and live-map preview. |
| Solutions | `#features` | Organiser, operator | GPS tracking, route intelligence, safety response. |
| For organisers | `#operations` | Organiser, operator | Device → Race Control → staff response model. |
| Live map | `/public` | Spectator | Privacy-filtered event map; requires an event parameter. |
| Log in | `/login` | Existing users | Access existing account. |
| Sign up | `/signup` | New members | Begin the member-account path. |

## CTA hierarchy

1. Primary: `Explore the demo` enters Race Control with simulated data and no login requirement.
2. Secondary: `Create an account` begins the Member account path.
3. Header retains `Log in` and `Sign up`; footer repeats recovery links.

## Visual composition

- The header is a compact white navigation bar with a single Signal Red sign-up action.
- The first fold is a full-width Signal Red-to-Event Black hero: product message and calls-to-action on the left; a rounded
  synthetic live-map preview on the right.
- The preview deliberately uses BHEP-only simulated event data and generic cartography. It includes
  visible map controls, a critical-alert card, online-count signal, and a non-functional timeline to
  convey the Race Control simulation without copying any third-party product or map content.
- The layout stacks copy before the preview on mobile and retains 44px-or-better controls.

## Public Live Map directory

`/public` without an event parameter is the public event directory. It mirrors the marketing
hierarchy of the landing page rather than exposing a blank state:

1. Branded white navigation shared with the landing page.
2. Signal Red-to-Event Black BHEP hero explaining privacy-protected public tracking, with a synthetic map illustration.
3. `Live and upcoming events` card grid. A real public event URL with an `event` parameter continues
   to open the privacy-protected tracker map.
4. Cards without a real published tracking URL are labelled as pending; only the explicit simulated
   demo opens Race Control.

## Member sign up and organizer upgrade

| Path | Intended user | Required form content | Post-submit state |
|---|---|---|---|
| Member Sign up | All new users | Full name, email, password, confirm password, consent to terms and privacy | Verify email, then join an event using event code or QR invitation. |
| Upgrade to Event Organizer | Verified Member | Organisation identity, organiser contact, event name/date/location, emergency contact, operations/safety confirmation, organizer terms | Review pending; create/manage event only after approval. |

Role assignment for Race Control, Field Staff, Medical, Marshal, and Device Officer remains an
organizer-admin invitation workflow, not a public sign-up option.

## Boundary

Event Setup, Device Fleet, Results, Audit & Operations, participant activation, and Field Staff
tasks are role-scoped workspace modules. They remain outside public landing navigation and are
defined in [[Phase-07-Information-Architecture]].

## Responsive and accessibility

- Desktop shows all links in a single row.
- On smaller widths, contextual links may wrap; the brand and Race Control CTA remain visible.
- No horizontal scroll; anchors use native fragment navigation.
- Main navigation has an accessible label and all destinations use descriptive text.
