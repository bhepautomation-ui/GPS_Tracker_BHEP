---
title: Source Register — GPS Tracker Product Builder
type: source-register
updated: 2026-08-02
tags: [sources, traceability, product-builder]
---

# Source Register

| ID | Sumber | Peran | Status |
|---|---|---|---|
| SRC-001 | `../AGENTS.md` | SOP AI Product Builder dan aturan persistensi fase | Aktif |
| SRC-002 | `../2026-07-03-gps-tracking-event-prd.md` | PRD final draft MVP awal | Referensi |
| SRC-003 | `../2026-07-22-gps-tracking-event-prd-v2.md` | PRD v2 dan acceptance criteria P0; pembaruan pengguna diterima 2026-07-22; SHA-256 `905c83933d7481d` | Artefak aktif Phase 6 |
| SRC-004 | `../product-builder-state.json` | State transisi fase kanonik | Aktif |
| SRC-005 | `../knowledge/` | Vault teknis proyek yang sudah ada | Aktif, dipertahankan |
| SRC-006 | `../graphify-out/` dan `../knowledge/graph/` | Output Graphify | Generated |
| SRC-007 | `Sessions/2026-07-22-implementation-sync-audit.md` | Snapshot hasil audit lokal dan sinkronisasi implementasi | Aktif |
| SRC-008 | Git commits `14fefa4` dan `c50c0a8` | Bukti implementasi dashboard Task 1–5 | Aktif |
| SRC-009 | `Reports/Build Progress 2026-07-28.md` | Snapshot pencapaian dan hasil validasi build terbaru | Aktif |
| SRC-010 | `../docs/superpowers/plans/2026-07-21-internal-simulation-dashboard-implementation-plan.md` | Rencana teknis demo dashboard 12 task | Referensi |
| SRC-011 | `Phases/Phase-07-Information-Architecture.md` | Sitemap, role/access, modul, hierarchy, dan traceability P0 | Artefak aktif Phase 7 |
| SRC-012 | `Phases/Phase-08-User-Flow.md` | User flow P0 dengan state dan decision point | Artefak aktif Phase 8 |
| SRC-013 | `Phases/Phase-09-Wireframe-Specification.md` | Spesifikasi 16 layar/workspace P0 | Artefak aktif Phase 9 |
| SRC-014 | `Phases/Phase-10-System-Design.md` | Arsitektur teknis MVP dan risk plan | Artefak aktif Phase 10 |
| SRC-015 | `Phases/Phase-11-Data-Model.md` | Entitas, relasi, lifecycle, retention, dan audit data | Artefak aktif Phase 11 |
| SRC-016 | `Phases/Phase-12-API-Specification.md` | Kontrak endpoint, auth, error, validasi, dan rate limit | Artefak aktif Phase 12 |
| SRC-017 | `Phases/Phase-13-UI-Design-System.md` | Token visual, responsive behavior, component states, dan handoff web/mobile | Artefak aktif Phase 13 |
| SRC-018 | `Phases/Phase-14-Prototype-and-Usability-Test.md` | Scope prototype, test scenario, observation sheet, dan heuristic issue | Artefak aktif Phase 14 |
| SRC-019 | `Phases/Phase-15-Development-Backlog.md` | Epic, engineering task, dependensi, DoD, acceptance, dan test case | Artefak aktif Phase 15 |
| SRC-020 | `Phases/Phase-16-Implementation-Plan.md` | Milestone, sprint, dependency map, release sequence, dan technical risk plan | Artefak aktif Phase 16 |
| SRC-021 | `../supabase/migrations/0004_data_integrity.sql` | Guard data telemetri, assignment aktif, dan index M0 | Implementasi Phase 17 |
| SRC-022 | `Phases/Phase-00-Idea-Intake.md` s.d. `Phase-05-MVP-Scope.md` | Backfill artefak pra-development berbasis PRD v2 | Aktif; retrospektif 2026-07-28 |
| SRC-023 | Traccar, RACEMAP, dan MAProgress official pricing pages | Verifikasi market/competitor Phase 4 | Ditinjau 2026-07-28 |
| SRC-024 | `../supabase/migrations/0005_ingestion_idempotency.sql` | Idempotency message per device dan rejection trail | Implementasi Phase 17 |
| SRC-025 | `../supabase/migrations/0006_event_scoped_rls.sql` | Assignment staff-event dan RLS scoped per event | Implementasi Phase 17 |
| SRC-026 | `../supabase/migrations/20260728031029_enforce_data_and_event_scoped_rls.sql` | Repair deployment RLS event-scoped ke Supabase remote | Implementasi/validasi Phase 17 |
| SRC-027 | `../supabase/migrations/20260728031244_add_atomic_device_assignment.sql` | RPC assignment perangkat atomik dan teraudit | Implementasi/validasi Phase 17 |
| SRC-028 | `../supabase/migrations/20260728031414_add_alert_lifecycle_transition.sql` | RPC lifecycle alert teraudit | Implementasi/validasi Phase 17 |
| SRC-029 | `../supabase/migrations/20260728031605_add_result_publication_workflow.sql` dan `../scripts/test-remote-rls.mjs` | Pembatasan publish hasil Official ke super admin dan bukti integration test remote | Implementasi/validasi Phase 17 |
| SRC-030 | `../supabase/migrations/20260728032425_add_public_tracking_privacy_projection.sql` | Policy opt-in public tracking, delay, pembulatan lokasi, privacy zone, dan RPC projection publik | Implementasi/validasi Phase 17 |
| SRC-031 | `../supabase/migrations/20260728033150_add_participant_auth_sessions.sql` | Participant session scope, bcrypt PIN verification, rate-limit attempt, RLS, dan help request | Implementasi/validasi Phase 17 |
| SRC-032 | `../supabase/migrations/20260728033553_ensure_pgcrypto_for_participant_auth.sql` dan `20260728033618_fix_participant_auth_pgcrypto_search_path.sql` | Repair extension/schema pgcrypto pada remote lama | Implementasi/validasi Phase 17 |
| SRC-033 | `../supabase/functions/participant-login/index.ts` | Edge Function BIB+PIN ke Supabase Auth session dengan app_metadata aman | Implementasi/validasi Phase 17 |
| SRC-034 | `../supabase/migrations/20260728034605_add_race_control_snapshot.sql` dan `../apps/dashboard/src/data/SupabaseDataSource.ts` | Snapshot Race Control staff-scoped dan adapter Realtime dashboard | Implementasi/validasi Phase 17 |
| SRC-035 | `../.github/workflows/ci.yml` | CI Node 22 untuk dashboard dan ingestion | Implementasi Phase 17 |
| SRC-036 | `../supabase/migrations/20260728035201_add_participant_qr_activation.sql` dan `../supabase/functions/participant-activate/index.ts` | Aktivasi QR peserta sekali pakai ke PIN bcrypt | Implementasi/validasi Phase 17 |
| SRC-037 | `../supabase/migrations/20260728035500_add_public_route_projection.sql` | GeoJSON route projection terbatas untuk event public-enabled | Implementasi/validasi Phase 17 |
| SRC-038 | `../supabase/migrations/20260728035714_add_checkpoint_verification_workflow.sql` | Verifikasi checkpoint manual event-scoped dan teraudit | Implementasi/validasi Phase 17 |
| SRC-039 | `../supabase/migrations/20260728035858_add_official_result_export.sql` | Projection export hasil Official authorized, revision, dan approver | Implementasi/validasi Phase 17 |
| SRC-040 | `../apps/dashboard/src/components/TrackerDetailPanel.tsx` | Panel detail tracker terpilih Race Control | Implementasi/validasi Phase 17 |
| SRC-041 | `../supabase/migrations/20260728040312_add_participant_import_workflow.sql` | Import peserta batch event-scoped dengan validation report | Implementasi/validasi Phase 17 |
| SRC-042 | `../supabase/migrations/20260728040854_add_device_ingestion_credentials.sql`, `../apps/ingestion/src/index.ts`, dan `../scripts/test-remote-rls.mjs` | Credential device terpisah, provisioning event-scoped, constant-time gateway verification, dan bukti remote | Implementasi/validasi Phase 17 |
| SRC-043 | `../supabase/migrations/20260728041350_add_race_control_route_snapshot.sql`, `../apps/dashboard/src/components/MapWorkspace.tsx`, dan `../apps/dashboard/src/components/TrackerDetailPanel.tsx` | Projection rute/checkpoint Race Control event-scoped, rendering live map, dan checkpoint action sesuai kategori tracker | Implementasi/validasi Phase 17 |
| SRC-044 | `../supabase/migrations/20260728042727_add_race_control_device_identifier.sql` dan `../apps/dashboard/src/domain/selectors.ts` | Identifier device aktif dalam snapshot staff untuk pencarian dashboard | Implementasi/validasi Phase 17 |
| SRC-045 | `../supabase/migrations/20260728043111_add_alert_self_assignment.sql` | Ownership alert teraudit dan event-scoped | Implementasi/validasi Phase 17 |
| SRC-046 | `Operations/Event-Operations-Runbook.md` dan `Operations/Release-Readiness-Checklist.md` | Runbook operasi dan evidence gate release dari PRD v2 | Draft Phase 17 |
| SRC-047 | `../.github/workflows/ci.yml` dan `../apps/mobile/package.json` | CI type-check React Native dari instalasi bersih pada Node 22 | Implementasi/validasi Phase 17 |
| SRC-048 | `../apps/mobile/App.tsx` dan `../apps/mobile/README.md` | Baseline UI peserta React Native dengan data simulasi dan batas integrasi live | Implementasi Phase 17 |
| SRC-049 | `../apps/mobile/lib/supabase.ts`, `../apps/mobile/App.tsx`, dan `../supabase/functions/participant-login/index.ts` | Login peserta mobile BIB+PIN, storage sesi native, dan kontrak Edge Function | Implementasi/validasi Phase 17 |
| SRC-050 | `../apps/mobile/lib/supabase.ts`, `../apps/mobile/App.tsx`, dan `../supabase/migrations/20260728033150_add_participant_auth_sessions.sql` | Pengiriman bantuan darurat peserta melalui RPC event-scoped | Implementasi/validasi Phase 17 |
| SRC-051 | `../supabase/migrations/20260728045654_add_participant_location_submission.sql` dan `../supabase/migrations/20260728045958_add_participant_route_projection.sql` | Lokasi dan projection rute/checkpoint mobile yang scoped ke sesi peserta | Implementasi/validasi Phase 17 |
| SRC-052 | `Reports/Phase-17-Verification-2026-07-28.md` | Bukti verification lintas aplikasi, database, dan gate eksternal Phase 17 | Aktif |
| SRC-053 | `Reports/Security-Audit-2026-07-28.md` | Audit kode, secret exposure, authorization, dan CORS release risk | Aktif |
| SRC-054 | `Operations/Field-Validation-Protocol.md` | Protokol evidence perangkat, GPS vendor, jaringan, dan rollback untuk gate field/QA | Ready for execution |
| SRC-055 | `Operations/GPS-Vendor-Adapter-Contract.md` | Kontrak input vendor dan acceptance test adapter GPS nyata | Pending vendor input |
| SRC-056 | Referensi visual pengguna `Screenshot 2026-.png` | Pola layout direktori Live Maps: hero pengantar dan grid event | Ditinjau 2026-07-29; hanya pola layout, bukan aset/merek/data |
| SRC-057 | `../docs/brand-guidelines.md` dan `../assets/design-tokens.*` | Working brand identity, messaging, visual rules, and portable token source | Aktif mulai 2026-07-29 |
| SRC-058 | `Plans/2026-08-01-organizer-route-and-device-setup.md` | Rencana prioritas Organizer Workspace: route GPX/manual dan participant-device setup | Approved 2026-08-01 |
| SRC-059 | `../apps/dashboard/src/components/OrganizerWorkspace.tsx`, `../apps/dashboard/src/components/RouteStudio.tsx`, `../apps/dashboard/src/domain/organizer.ts`, dan `../apps/dashboard/src/domain/roster.ts` | Implementasi **demo/simulasi** Organizer Workspace (shell+gate fasad, Route Studio waypoint/GPX/publish, Registry, Device Fleet, Readiness); backend nyata ditunda | Commit `f12fec5` + review-fix; demo, no DB ([[CR-005-organizer-workspace]]) |
| SRC-060 | `Reports/Full-Project-Review-2026-08-02.md` | Audit menyeluruh governance, scope, arsitektur, implementasi, keamanan, test, dokumentasi, dan release readiness | Aktif; Phase 17 not release ready |

SOP berasal dari lampiran pengguna `pasted-text.txt` dan telah disalin utuh ke `AGENTS.md` pada 2026-07-22.
