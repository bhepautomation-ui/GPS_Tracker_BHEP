---
type: prd
status: implementation-aligned-draft
version: 3.0
project: GPS Tracking Event Platform
created: 2026-07-03
revised: 2026-08-13
supersedes: 2026-07-22-gps-tracking-event-prd-v2.md
phase: 17
phase_name: Development
target_event: Jakarta UCC 2026
tags:
  - gps-tracking
  - endurance-event
  - event-operations
  - safety
  - prd
  - phase-17
---

# PRD v3.0: GPS Tracking Event Platform

## 1. Executive Summary

GPS Tracking Event Platform adalah platform live tracking untuk event endurance yang menggabungkan
operasi internal organizer, pengelolaan tracker fisik, race control, safety workflow, public live map,
dan pengalaman penonton publik dalam satu produk web/mobile.

PRD v3 memperbarui PRD v2 agar selaras dengan hasil implementasi Phase 17 sampai 13 Agustus 2026:

- public website memakai empat menu utama: `Features`, `GPS Trackers`, `Live Events`, `Sign up / Log in`;
- setelah login, user masuk ke `Organizer Workspace` berbasis top navigation operasional;
- `Tracking Maps` menjadi daftar event/map internal dengan event settings dan Race Control sebagai aksi eksplisit;
- `+ Create Map` menjadi flow `Create New Tracking Map` dan `Single Map` admin setup dengan tab mandiri;
- `Trackers` menjadi admin surface untuk tracker management, message templates, dan SIM cards;
- `/events` menjadi direktori live event publik dan detail event memiliki mode `Live`, `Windy`, `Leaderboard`, `Replay`, `Analytics`, dan `#Photo`;
- brand visual menggunakan GPS Tracker/BHEP Signal Red dan graphite, bukan warna/aset kompetitor.

PRD ini tidak menyatakan produk production-ready. Sebagian besar rebaseline frontend saat ini masih
bersifat demo/client-side dan harus dihubungkan ke auth, API, storage, billing/quota, provider peta,
weather, replay telemetry, analytics, dan photo/social ingestion sebelum release.

## 2. Document Control

| Atribut | Nilai |
|---|---|
| Status | Implementation-aligned draft |
| Versi | 3.0 |
| Revisi | 2026-08-13 |
| Fase aktif | Phase 17 - Development |
| PRD sebelumnya | `2026-07-22-gps-tracking-event-prd-v2.md` |
| Change request | `obsidian-vault/Changes/CR-006-prd-v3-implementation-sync.md` |
| Model penggunaan awal | Internal organizer, dengan public live tracking untuk penonton |
| UI language | English polished labels |
| Dokumentasi governance | `obsidian-vault/` |

## 3. Problem Statement

Organizer event endurance mengalami kesulitan memantau peserta, tracker, rute, safety alert, hasil,
dan public tracking ketika semua informasi tersebar di peta, chat, spreadsheet, dan vendor tracker
terpisah. Kondisi ini menyebabkan race control lambat mengambil keputusan, histori peserta rentan
putus saat tracker diganti, public map berisiko membocorkan data internal, dan proses setup event
tidak memiliki workflow yang konsisten.

Solusi saat ini tidak memadai karena tidak menyatukan event setup, tracker readiness, race control,
public map, participant visibility, audit trail, dan safety workflow dalam satu workspace operasional.

## 4. Product Goals

- Menyediakan workspace organizer yang cepat dipakai untuk membuat, mengelola, dan memonitor tracking map.
- Menyediakan Race Control internal dengan live map, freshness, leaderboard, alert panel, route progress,
  participant registry, device fleet, dan readiness.
- Menyediakan Create Map flow yang cukup rinci untuk Single Map setup, namun tetap bisa disederhanakan
  pada iterasi berikutnya.
- Menyediakan public Live Events experience yang bisa dibuka tanpa login, aman secara privasi, dan
  mendukung tab map/weather/replay/analytics/photo.
- Menjaga pemisahan data internal, participant, dan public.
- Mempertahankan requirement backend P0 dari PRD v2: ingestion idempotent, event-scoped security,
  participant auth, public privacy projection, result publication, audit trail, dan device assignment.

## 5. Non-Goals

- Production auth/security refactor untuk workspace web pada pass frontend ini.
- Integrasi billing/quota production.
- Marketplace tracker lengkap.
- Payment/ticketing event.
- Timing resmi presisi tinggi seperti RFID/photo finish.
- Integrasi Windy/weather API nyata pada pass frontend ini.
- Replay telemetry backend production pada pass frontend ini.
- Social/photo ingestion production pada pass frontend ini.
- Multi-tenant SaaS self-service penuh.
- Menyalin brand, logo, atau aset visual RACEMAP/FollowMyChallenge.

## 6. Target Users

| User | Kebutuhan utama |
|---|---|
| Super Admin | Mengelola event, organizer, policy, audit, hasil official, dan akses global. |
| Organizer / Admin Event | Membuat tracking map, mengelola peserta, rute, tracker, public map, dan Race Control. |
| Race Control Staff | Memantau live map, freshness, alerts, participants, route progress, leaderboard, dan incident workflow. |
| Field Staff / Marshal / Medic / Sweeper | Melihat assignment, lokasi relevan, task, checkpoint, dan bantuan peserta. |
| Participant | Melihat rute/status diri, checkpoint, leaderboard provisional, dan mengirim bantuan. |
| Public Viewer | Membuka live event map, melihat peserta publik, replay, analytics publik, dan photo feed yang diizinkan. |

## 7. User Needs

- Organizer perlu masuk dari public site ke workspace tanpa melihat menu internal di navbar publik.
- Organizer perlu melihat daftar tracking maps ongoing/upcoming/finished dan membuka pengaturan event.
- Organizer perlu membuat Single Map dengan konfigurasi Basic, Map, Participants, Visualisation, Prediction,
  Data API, Sponsor, Leaderboard, Advanced, Passcode/Keys, Analytics, dan Integrations secara terpisah.
- Organizer perlu mengelola tracker fisik, message template, dan SIM card dari menu `Trackers`.
- Race Control perlu tetap memakai engine map, leaderboard, alert panel, route studio, participant registry,
  dan device fleet yang sudah ada.
- Public viewer perlu menemukan event dari `/events`, membuka detail event, dan berpindah antar tab tanpa login.
- Public viewer perlu participant popup yang informatif namun tetap mengikuti policy data publik.

## 8. Product Surface And Navigation

### 8.1 Public Navigation

Public navbar hanya memiliki empat top-level items:

- `Features`
  - `SafeMap`
  - `Leaderboard`
  - `Tracking Map`
- `GPS Trackers`
  - `Rent Trackers`
  - `Purchase Trackers`
  - `Equipment`
  - `M2M SIM Card`
- `Live Events`
- `Sign up / Log in`

Public navbar tidak boleh menampilkan `Race Control`, `Organizer`, atau route internal workspace.

### 8.2 Public Routes

| Route | Tujuan |
|---|---|
| `/` | Landing page dengan feature anchors. |
| `/trackers` | Public GPS tracker catalog. |
| `/events` | Public live event directory. |
| `/events/:slug` | Public live event detail. |
| `/login` | Access page login facade. |
| `/signup` | Access page signup facade. |
| `/public` | Backward-compatible public map route. |

### 8.3 Internal Routes

| Route | Tujuan |
|---|---|
| `/workspace` | Main post-login Organizer Workspace. |
| `/organizer` | Alias ke workspace. |
| `/dashboard` | Direct Race Control shortcut/backward compatibility. |

Internal workspace navigation can remain client-side state until backend routing/auth is finalized.

## 9. Functional Requirements

## 9.1 Access And Demo Auth

- Login/signup demo harus mengarahkan user ke `/workspace`.
- Access page harus tetap jelas sebagai facade sampai production auth tersedia.
- Privileged operational roles tetap invitation/assignment based pada production plan.
- Demo auth tidak boleh diklaim sebagai Supabase production auth.

## 9.2 Organizer Workspace

- Workspace menggunakan top navigation horizontal, bukan sidebar organizer lama.
- Top bar memuat brand GPS Tracker/BHEP, menu `Tracking Maps`, `Trackers`, `Support`, `+ Create Map`,
  dan area user demo staff.
- `Trackers` memiliki dropdown:
  - `Management`;
  - `Message Template`;
  - `Simcard`.
- Default workspace view adalah `Tracking Maps`.
- `Support` boleh berupa placeholder polished untuk docs/how-to.
- Warna dan state aktif menggunakan BHEP Signal Red/graphite, bukan RACEMAP blue.

## 9.3 Tracking Maps

- `Tracking Maps` menampilkan daftar event/maps dengan row dense:
  - thumbnail/brand mark;
  - map/event ID;
  - event name bila tersedia;
  - start/end date;
  - tags `SINGLE MAP`, `UPCOMING`/`ONGOING`/`FINISHED`, `TRIAL`;
  - quick action;
  - `Map`;
  - overflow.
- Header memuat title, primary `Create Map`, search, active `List` control, dan filter.
- Search memfilter demo rows by ID/name/status.
- Filter mendukung `All`, `Ongoing`, `Upcoming`, `Finished`.
- Usage sidebar menampilkan current usage demo untuk API/leaderboard loads, GPS device, map/monitor loads,
  dan transponder.
- Klik event ID membuka event admin/settings tab `Basic`.
- Klik row action `Map` membuka event admin/settings tab `Map`.
- Race Control tetap tersedia sebagai aksi eksplisit dari event settings, bukan satu-satunya destination.
- Created map dari flow `+ Create Map` harus muncul di daftar `Tracking Maps` pada state frontend demo.

## 9.4 Create New Tracking Map

- Klik `+ Create Map` membuka modal `Create New Tracking Map`.
- Modal menyediakan pilihan:
  - `Single Map` active;
  - `Safemap` disabled/placeholder;
  - `Group Map` placeholder;
  - `Stages` placeholder.
- `Single Map` membuka setup admin map.
- Copy modal harus menjelaskan trial/demo tidak menagih biaya pada tahap ini.
- Harga atau base price pada UI demo tidak boleh dianggap billing production.

## 9.5 Single Map Event Admin

Single Map setup harus memakai tabs/sections mandiri, tidak ditumpuk di dalam `Basic`:

- `Basic`
- `Map`
- `Visualisation`
- `Participants`
- `Documentation`
- `Prediction`
- `Data API`
- `Sponsor Logo`
- `Leaderboard`
- `Advanced`
- `Passcode/Keys`
- `Analytics`
- `Integrations`

Requirement per tab:

- `Basic` memuat status map, title/name, date/time, sport/type, visibility/trial/base setup information.
- `Map` adalah map-first view dengan route preview, elevation chart, map style controls, zoom/fullscreen,
  dan right-side layer/control rail.
- `Map` tidak boleh merender dua map. Route Studio capability digabung sebagai summary/action di right rail.
- Right rail `Map` memuat `Tracks and Lines`, track row, `Add Track`, `Remove all tracks`,
  `Points of Interest`, `Splits`, `Viewport`, `External Layers`, dan `Import/Export`.
- `Visualisation` mengelola public display settings dan map appearance placeholders.
- `Participants` menghubungkan participant registry/import/assignment workflow existing.
- `Prediction` menampung ETA/prediction toggles sebagai placeholder sampai backend siap.
- `Data API` menampilkan API enablement, keys placeholder, docs, dan integration readiness.
- `Sponsor Logo` mengelola sponsor placement placeholders.
- `Leaderboard` memakai leaderboard existing sebagai feature basis dan configuration surface.
- `Advanced` memuat technical toggles/retention/visibility placeholders.
- `Passcode/Keys` memuat passcode/access-key placeholders.
- `Analytics` memuat analytics reporting placeholders.
- `Integrations` memuat external integrations placeholders.

## 9.6 Race Control

- Race Control tetap memakai shell existing:
  - live/simulation map;
  - route rendering;
  - tracker markers;
  - status freshness;
  - tracker list/search/filter;
  - leaderboard;
  - alert panel;
  - tracker detail;
  - participant registry;
  - device fleet/readiness;
  - route studio logic where relevant.
- `/dashboard` tetap membuka Race Control directly.
- Dari workspace, Race Control dibuka sebagai bagian dari event context.
- Race Control tidak boleh muncul sebagai public navbar item.

## 9.7 Trackers Admin

`Trackers > Management` harus memuat:

- filter/category rail;
- tracker table;
- search;
- add tracker action;
- row selection;
- inspector/detail panel dengan tracker/cell-related sections;
- reuse participant registry and device fleet existing.

`Trackers > Message Template` harus memuat:

- table untuk `Your templates`;
- table untuk `Public templates`;
- columns seperti name/id/variant/public/tracker types/action pada demo.

`Trackers > Simcard` harus memuat:

- SIM card page/table;
- search by ICCID/name/MSISDN;
- empty state ketika belum ada SIM card subscribed;
- placeholder untuk next iteration.

## 9.8 Public GPS Trackers Catalog

`/trackers` harus memiliki section:

- `Rent Trackers`;
- `Purchase Trackers`;
- `Equipment`;
- `M2M SIM Card`.

Catalog adalah public marketing/product surface. Commerce, stock, pricing, payment, and fulfillment
production flows remain out of scope until explicitly scoped.

## 9.9 Public Live Events Directory

`/events` harus:

- menampilkan directory public live maps;
- memiliki sections `Live Now`, `Starting in the next seven days`, dan archive/recent finished maps;
- setiap event card menampilkan discipline, place, date, route distance, field/participants, status,
  dan CTA `Open tracking`;
- membuka `/events/:slug` tanpa login.

## 9.10 Public Live Event Detail

Detail event public harus memiliki topbar event dan tabs:

- `Live`;
- `Windy`;
- `Leaderboard` bila event mengaktifkannya;
- `Replay`;
- `Analytics`;
- `#Photo`.

`Live` requirements:

- fullscreen/public map experience;
- route/checkpoint/distance layer;
- participant markers;
- map controls;
- status/update bar;
- participant popup on marker click;
- popup data can include rank, start number, category, penalty, tracker label, seen time, next checkpoint,
  distance/progress, speed, ETA/time, weather summary, battery, and track show/hide controls when policy allows.

`Windy` requirements:

- map mode, not small overlay panel;
- weather/wind layer fills the map;
- participant pins remain visible;
- `Windy.com` label;
- `Change Layer` control;
- bottom forecast timeline/play control.

`Replay` requirements:

- map mode, not small overlay panel;
- left control rail with `Global Controls`, `Status Controls`, `Tag Filters`, `Group Controls`, `Participants`;
- bottom replay timeline/play/speed control;
- checkpoint/route context remains visible.

`Leaderboard` requirements:

- event-conditional tab;
- if disabled for an event, tab is hidden;
- if enabled, it renders current race order as its own surface/table.

`Analytics` requirements:

- full dashboard surface, not map overlay;
- header `Analytics Dashboard`;
- participant overview donut charts;
- recent progress;
- top distance/progress chart;
- progress table with name/start/group/current position/distance/speed/total distance.

`#Photo` requirements:

- full social/photo feed surface;
- masonry/grid photo tiles;
- likes/comments/captions metadata in demo;
- `Load more` control.

## 9.11 Event Setup, Route, Participants, Results, And Safety Backend

The following PRD v2 requirements remain active:

- event/category/route/checkpoint/COT setup;
- GPX import and route versioning;
- participant CSV import and validation;
- device assignment/reassignment history;
- location ingestion with device authentication;
- duplicate/out-of-order/backfill handling;
- current position separated from historical updates;
- freshness states;
- route progress and ETA;
- alert rules and incident workflow;
- emergency help request;
- provisional/official results;
- result revision and authorized export;
- event-scoped RLS and participant-scoped RLS;
- public privacy projection;
- audit trail and retention.

## 10. Data Visibility And Privacy

Data visibility remains three-layered:

- `Internal`: precise location, device health, battery, alert, incident, contact, chat, assignment history.
- `Event Participant`: limited event participant data according to event policy.
- `Public`: minimum dotwatching data only.

Public route/detail surfaces must not expose:

- phone number;
- emergency contact;
- internal alert/incident notes;
- chat;
- raw telemetry;
- hidden operational unit location;
- private participant fields;
- precise location inside privacy zones.

Public location can be delayed, rounded, hidden by privacy zone, or disabled per event.

## 11. Non-Functional Requirements

## 11.1 Performance

- Dashboard target remains 160 active trackers.
- Public live detail should remain usable on desktop and mobile.
- Map surfaces should not reflow unpredictably when switching tabs.
- Search/filter interactions should respond in under 1 second for MVP demo data.
- Public map must keep a lightweight/fallback strategy for slow connections in production.

## 11.2 Reliability

- Ingestion remains idempotent.
- Backfill cannot overwrite current live state.
- Workspace demo state can be client-side during Phase 17, but production must persist event map data.
- Created maps in demo must remain internally consistent within the current browser session.

## 11.3 Security

- Production workspace must not rely on demo login facade.
- Staff auth must be real before production usage.
- Event settings, tracker management, Race Control, and admin APIs require event-scoped authorization.
- Public `/events/:slug` must use public-safe projections only.
- Device credential/token handling must not leak secrets in logs or frontend payloads.

## 11.4 Accessibility

- Public and internal navigation must be reachable by keyboard.
- Tabs must expose current state.
- Map-only data must have textual alternatives where operationally important.
- Status cannot rely on color alone.
- Buttons must have accessible names.

## 11.5 Visual And Brand Requirements

- Use GPS Tracker/BHEP brand language.
- Primary accent: Signal Red; neutral surfaces: graphite/off-white/white.
- Competitor references are layout/interaction references only.
- Do not copy competitor logo, brand colors, textual identity, or assets.
- Operational interfaces should be dense, light, and scannable.

## 12. Conceptual Data Model Updates

PRD v2 core entities remain active. PRD v3 adds or makes explicit:

- `TrackingMap` / event-map view model;
- `MapType` (`Single Map`, `Safemap`, `Group Map`, `Stages`);
- `EventAdminSection`;
- `PublicLiveEvent`;
- `PublicLiveTabConfig`;
- `PublicPhotoItem`;
- `ReplaySession`;
- `WeatherLayerConfig`;
- `UsageQuotaSnapshot`;
- `MessageTemplate`;
- `SimCard`;
- `TrackerInventoryFilter`;
- `SponsorAsset`;
- `IntegrationConfig`;
- `PasscodeKey`;

Production persistence is not required for all new entities in the current frontend pass, but API/data
model planning must account for them before production.

## 13. Analytics Requirements

- Track public event directory opens.
- Track public event detail tab usage.
- Track participant popup opens.
- Track workspace Tracking Maps search/filter usage.
- Track Create Map modal open and Single Map start.
- Track event admin tab usage.
- Track Race Control open from workspace event context.
- Track tracker management tab usage.
- Track public map error/empty/loading states.

No analytics event may include private participant contact, emergency contact, raw coordinates, device
secret, or internal incident notes.

## 14. Acceptance Criteria

## 14.1 Public Navigation

Given a visitor opens `/`
When the public nav is rendered
Then only `Features`, `GPS Trackers`, `Live Events`, and `Sign up / Log in` appear as top-level public items.

Given a visitor opens the public nav
When `Features` is expanded
Then `SafeMap`, `Leaderboard`, and `Tracking Map` are available.

Given a visitor opens the public nav
When `GPS Trackers` is expanded
Then `Rent Trackers`, `Purchase Trackers`, `Equipment`, and `M2M SIM Card` are available.

## 14.2 Workspace

Given a user completes demo login/signup
When access succeeds
Then the app redirects to `/workspace`.

Given the workspace is open
When the top nav is rendered
Then `Tracking Maps`, `Trackers`, `Support`, and `+ Create Map` are available.

Given `Trackers` is opened
When the dropdown is rendered
Then `Management`, `Message Template`, and `Simcard` are available.

## 14.3 Tracking Maps

Given workspace default view is open
When `Tracking Maps` renders
Then event rows, search, list control, filter, and usage sidebar are visible.

Given a search or filter is changed
When rows are filtered
Then visible rows update without page reload.

Given an event row ID is clicked
When the event opens
Then event settings open at `Basic`.

Given an event row `Map` action is clicked
When the event opens
Then event settings open at `Map`.

## 14.4 Create Map And Event Admin

Given organizer clicks `+ Create Map`
When the modal opens
Then `Single Map`, `Safemap`, `Group Map`, and `Stages` choices are visible.

Given organizer chooses `Single Map`
When setup opens
Then each event admin section renders as an independent tab.

Given the `Map` tab opens
When route tools are rendered
Then only one map is visible and route editing actions appear in the right control rail.

Given `Save basic setup` is submitted in demo
When the workspace returns to Tracking Maps
Then the created map appears in the list.

## 14.5 Trackers Admin

Given `Trackers > Management` is opened
When the page renders
Then filter rail, tracker table, search/action controls, and inspector are visible.

Given `Trackers > Message Template` is opened
When the page renders
Then own/public template table surfaces are visible.

Given `Trackers > Simcard` is opened
When the page renders
Then SIM card table/search and empty state are visible.

## 14.6 Public Live Events

Given a visitor opens `/events`
When the page renders
Then `Live Now`, `Starting in the next seven days`, and recent finished/archive sections are visible.

Given a visitor opens an event detail
When `Live` is active
Then the map, route/checkpoint markers, participant markers, controls, status bar, and marker popup flow work.

Given `Windy` is clicked
When the tab opens
Then weather map mode, `Windy.com`, `Change Layer`, participant pins, and forecast timeline are visible.

Given `Replay` is clicked
When the tab opens
Then replay map mode, left control rail, and bottom replay timeline are visible.

Given `Analytics` is clicked
When the tab opens
Then a full analytics dashboard with participant overview and progress table is visible.

Given `#Photo` is clicked
When the tab opens
Then a social/photo feed with `Load more` is visible.

Given an event has leaderboard disabled
When its event detail renders
Then the `Leaderboard` tab is hidden.

## 15. Implementation Status As Of 2026-08-13

Implemented frontend/demo:

- public 4-item navigation;
- `/trackers` catalog skeleton;
- `/events` directory;
- `/events/:slug` live event detail and tabs;
- participant popup demo;
- workspace top nav;
- Tracking Maps list/search/filter/usage sidebar;
- Create Map type modal;
- Single Map tabbed event admin;
- Map tab one-map right rail;
- Trackers Management/Message Template/Simcard admin surfaces;
- workspace/Race Control reuse;
- smoke tests for the above.

Implemented backend/security foundations from earlier Phase 17:

- Supabase migrations for event-scoped RLS;
- participant auth/session foundations;
- public privacy projection;
- ingestion idempotency/device credential foundations;
- race control snapshot foundations;
- result publication/export foundations.

Still not production-ready:

- real staff auth and workspace authorization in web UI;
- persistent event map creation/list API;
- production billing/quota;
- real tracker commerce flow;
- real Weather/Windy API;
- replay telemetry service;
- analytics backend;
- photo/social ingestion;
- production tile provider strategy;
- browser/device visual QA beyond jsdom smoke coverage;
- full security re-audit after frontend rebaseline.

## 16. Risks

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Frontend demo terlihat seperti production | Salah penggunaan sebelum security/auth siap | Label internal/demo, gate production, PRD status jelas. |
| Event admin tabs terlalu kompleks | Organizer bingung saat setup awal | Iterasi berikutnya menyederhanakan default fields dan progressive disclosure. |
| Meniru kompetitor terlalu dekat | Risiko brand/legal dan produk tidak punya identitas | Gunakan referensi hanya untuk layout/behavior; warna/aset/copy BHEP. |
| Public event tabs membuka data terlalu luas | Risiko privasi peserta | Public projection, tab config, privacy policy, API field allowlist. |
| Map/replay/weather berat di mobile | UX lambat | Lightweight mode, lazy loading, code-splitting, provider caching. |
| Client-side created maps hilang saat refresh | Demo tidak sesuai ekspektasi production | Tandai sebagai frontend demo; prioritas API persistence berikutnya. |
| Auth web belum production | Internal data risk | Jangan release workspace production sampai auth/RLS/role audit selesai. |

## 17. Open Questions

- Nama final brand apakah tetap `GPS Tracker BHEP` atau akan dipoles ulang sebelum public launch?
- Apakah `Safemap`, `Group Map`, dan `Stages` masuk MVP production atau tetap placeholder P1?
- Field mana saja di `Basic` yang wajib untuk organizer Indonesia agar tidak terlalu kompleks?
- Apakah `Leaderboard` default aktif untuk semua event atau mengikuti event-type/tab config?
- Apakah public participant popup boleh menampilkan battery, tracker label, dan penalty pada semua event?
- Provider weather apa yang dipakai untuk tab `Windy` production?
- Sumber photo feed: manual upload, Instagram embed/API, hashtag scraper, atau organizer media admin?
- Apakah tracker rental/purchase akan menjadi commerce flow internal, catalog-only, atau full checkout?
- Bagaimana model pricing/quota final untuk API/leaderboard loads, GPS device, map loads, transponder?
- Kapan full browser/device visual QA dijalankan untuk `/workspace` dan `/events/:slug`?

## 18. Release Gate Updates

Sebelum production public/private release:

- PRD v3 acceptance criteria harus dipetakan ke backlog Phase 17/18.
- Staff auth production harus menggantikan demo facade untuk workspace.
- Event map creation/list persistence harus tersedia.
- Public live event payload harus diverifikasi tidak membawa internal/private fields.
- Public tab config per event harus tersimpan di backend.
- Security review harus mengulang stored XSS, role scope, RLS, API field exposure, and auth bypass checks.
- Visual QA harus dilakukan di desktop/mobile real browser.
- `npm run check` dan `npm run build` dashboard harus PASS.
- Graphify dan Obsidian memory harus sinkron.

## 19. Change Summary From PRD v2

- Public map scope diperluas menjadi `Live Events` directory plus detail tabs.
- Event replay, weather layer, analytics, sponsor/photo/feed yang dulu P1 kini dipromosikan menjadi
  frontend demo surface, tetapi backend production tetap future integration.
- Organizer workspace berubah dari generic organizer/demo surface menjadi operational event-map workspace.
- Create Map menjadi core workflow untuk Single Map setup.
- Trackers admin menjadi explicit internal module dengan management/message template/SIM card.
- Public navigation dan brand rules dikunci.
- Route compatibility `/workspace`, `/organizer`, `/dashboard`, `/public`, `/events` dikunci.

## 20. Definition Of Done For This PRD Sync

- PRD v3 tersedia sebagai artefak root.
- Change Request `CR-006` dibuat.
- Phase 06 note menunjuk PRD v3 sebagai artefak aktif terbaru.
- Source Register diperbarui.
- Product state mencatat PRD v3 sebagai active requirement artifact while Phase 17 remains in progress.
- Graphify update berhasil.
