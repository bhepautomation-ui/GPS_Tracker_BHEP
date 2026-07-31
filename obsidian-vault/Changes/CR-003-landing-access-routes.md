---
title: CR-003 — Landing Access Routes
type: change-request
status: APPROVED BY USER
date: 2026-07-29
---

# CR-003 — Landing Access Routes

**Requested change:** Add Log in and Sign up paths to the landing navigation.

**Reason:** Visitors need visible access entry points.

**Affected screens:** Landing, Login, Sign up.

**Access model revision:** All public sign-up creates a **Member** account. Event Organizer is an
upgrade workflow, not a separate anonymous account type.

- Member creates a personal account, verifies email, and joins an event through event code/QR.
- Member may submit an **Upgrade to Event Organizer** application. The application is reviewed
  against organization identity, organizer contact, event details, safety/operations plan, and
  required policy agreement before approval.
- Approved organizer may create/manage events and invite staff. Staff account roles remain
  invitation/provisioning controlled. The UI must not claim self-service privileged access.

**ASSUMPTION pending business policy:** Organizer upgrade minimum criteria are verified email and
phone, organisation identity, an event name/date/location, an emergency contact, and acceptance of
organizer terms. Required legal documents, fee, SLA, and review time remain open questions.

**Decision:** Approved by direct user request on 2026-07-29.
