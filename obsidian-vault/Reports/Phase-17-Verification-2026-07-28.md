---
title: Phase 17 Verification Evidence — 2026-07-28
type: verification-report
phase: 17
status: PASS WITH WARNINGS
---

# Phase 17 Verification Evidence

## Verified implementation

| Area | Evidence | Result |
|---|---|---|
| Dashboard | `apps/dashboard`: `npm run check`, 27 tests termasuk render DOM 160 tracker; `npm run build` | PASS |
| Ingestion | `apps/ingestion`: `npm run check`; dry-run TCP simulator enam sampel | PASS; JSON log metadata-only |
| Mobile type/build | `apps/mobile`: `npm ci`, `npm run check`, `npx expo-doctor`, `npm run bundle:android` | PASS; 688-module Android bundle |
| Supabase migration | `supabase migration list` | Local/remote aligned through `20260728051759` at last verification |
| Supabase RLS | `scripts/test-remote-rls.mjs` | PASS: event scope, participant session/location, public privacy, Field Staff workspace, checkpoint verification, and cross-event denial |
| CI | `.github/workflows/ci.yml` parsed as YAML; mobile check and Android bundle included | PASS locally |

## Mobile scope now implemented

- Participant: QR activation, BIB+PIN login, protected session, route/location map, consent-gated
  background location upload, emergency RPC, profile/privacy.
- Field Staff: email/password login, event assignment read, BIB lookup, checkpoint verification.
- All mobile privileged actions use Supabase session/RPC boundaries; no service-role key is exposed.

## Warnings and gates that remain external

- A real GPS-vendor protocol contract is still absent; the HTTP JSON adapter is not vendor proof.
- Device field tests, camera scan tests, background-location endurance, slow-network behavior, and UAT
  have not been run on physical devices.
- Regression DOM 160 tracker bukan benchmark performa browser nyata; browser/device load test tetap
  merupakan gate QA/release.
- Production hosting/domain, map-provider production credentials, monitoring, backup restore test,
  rollback rehearsal, legal/support contacts remain release gates.
- Mobile dependency audit retains 10 Moderate transitive Expo/xcode findings; automatic remediation
  would downgrade Expo to SDK 46 and was not accepted.
- Log sink, monitoring dashboard, alert routing, dan owner on-call belum dapat diaktifkan karena
  hosting/provider produksi belum dipilih.

## Conclusion

```text
PHASE: 17 — Development
STATUS: IN PROGRESS
IMPLEMENTATION EVIDENCE: PASS WITH WARNINGS
NEXT REQUIRED WORK: complete remaining vendor/field dependencies, then execute Phase 18 QA.
```

## Related

- [[Phase-17-Development]]
- [[Release-Readiness-Checklist]]
- [[Event-Operations-Runbook]]
