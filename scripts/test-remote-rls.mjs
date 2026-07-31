import { randomUUID } from 'node:crypto';

const projectUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!projectUrl || !serviceKey) throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib tersedia.');

const suffix = randomUUID().slice(0, 8);
const password = `RlsTest-${randomUUID()}!`;
const emailA = `rls-a-${suffix}@example.invalid`;
const emailB = `rls-b-${suffix}@example.invalid`;
const emailAdmin = `rls-admin-${suffix}@example.invalid`;
const resources = { users: [], appUsers: [], events: [], devices: [], loginBibs: [] };

async function request(path, options = {}, jwt = serviceKey) {
  const response = await fetch(`${projectUrl}${path}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers ?? {}),
    },
  });
  const text = await response.text();
  let body;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { response, body };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function createUser(email) {
  const { response, body } = await request('/auth/v1/admin/users', {
    method: 'POST', body: JSON.stringify({ email, password, email_confirm: true }),
  });
  assert(response.ok && body?.id, `Gagal membuat user uji: ${response.status}`);
  resources.users.push(body.id);
  return body.id;
}

async function login(email) {
  const { response, body } = await request('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, serviceKey);
  assert(response.ok && body?.access_token, `Gagal login user uji: ${response.status}`);
  return body.access_token;
}

async function insert(table, row) {
  const { response, body } = await request(`/rest/v1/${table}`, {
    method: 'POST', body: JSON.stringify(row),
  });
  assert(response.ok && Array.isArray(body) && body[0], `Gagal insert ${table}: ${response.status}`);
  return body[0];
}

async function selectWithUser(table, filter, jwt) {
  const { response, body } = await request(`/rest/v1/${table}?select=*&${filter}`, { method: 'GET' }, jwt);
  assert(response.ok, `Select ${table} gagal: ${response.status}`);
  return body;
}

async function functionRequest(name, body) {
  const response = await fetch(`${projectUrl}/functions/v1/${name}`, {
    method: 'POST',
    headers: { apikey: serviceKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let result;
  try { result = text ? JSON.parse(text) : null; } catch { result = text; }
  return { response, body: result };
}

async function cleanup() {
  for (const bib of resources.loginBibs) {
    await request(`/rest/v1/participant_login_attempt?bib=eq.${encodeURIComponent(bib)}`, { method: 'DELETE' });
  }
  for (const eventId of resources.events) {
    await request(`/rest/v1/event?id=eq.${eventId}`, { method: 'DELETE' });
  }
  for (const deviceId of resources.devices) {
    await request(`/rest/v1/tracking_device?id=eq.${deviceId}`, { method: 'DELETE' });
  }
  for (const userId of resources.appUsers) {
    await request(`/rest/v1/app_user?id=eq.${userId}`, { method: 'DELETE' });
  }
  for (const userId of resources.users) {
    await request(`/auth/v1/admin/users/${userId}`, { method: 'DELETE' });
  }
}

try {
  const userA = await createUser(emailA);
  const userB = await createUser(emailB);
  const superAdmin = await createUser(emailAdmin);
  resources.appUsers.push(userA, userB, superAdmin);
  await insert('app_user', { id: userA, full_name: 'RLS Test A', role: 'operator' });
  await insert('app_user', { id: userB, full_name: 'RLS Test B', role: 'operator' });
  await insert('app_user', { id: superAdmin, full_name: 'RLS Test Super Admin', role: 'super_admin' });

  const startsAt = new Date(Date.now() + 60_000).toISOString();
  const endsAt = new Date(Date.now() + 3_660_000).toISOString();
  const eventA = await insert('event', {
    name: `RLS Event A ${suffix}`, starts_at: startsAt, ends_at: endsAt,
    public_tracking_enabled: true, public_tracking_delay_seconds: 120,
  });
  const eventB = await insert('event', { name: `RLS Event B ${suffix}`, starts_at: startsAt, ends_at: endsAt });
  resources.events.push(eventA.id, eventB.id);
  await insert('event_staff_assignment', { event_id: eventA.id, user_id: userA, assignment_role: 'operator' });
  const categoryA = await insert('event_category', { event_id: eventA.id, name: `RLS Category ${suffix}` });
  const trackerA = await insert('tracker', {
    event_id: eventA.id, event_category_id: categoryA.id, role: 'participant', bib: `RLS-${suffix}`,
    display_name: 'RLS Tracker A', public_tracking_enabled: true,
  });
  const routeA = await insert('route', {
    event_category_id: categoryA.id, name: 'RLS Public Route',
    geom: 'SRID=4326;LINESTRING(106.827153 -6.175392,106.828000 -6.174000)', total_distance_m: 220,
  });
  const checkpointA = await insert('checkpoint', {
    route_id: routeA.id, sequence: 1, name: 'RLS Checkpoint', location: 'SRID=4326;POINT(106.828000 -6.174000)',
  });
  resources.loginBibs.push(trackerA.bib);
  const trackerQr = await insert('tracker', {
    event_id: eventA.id, event_category_id: categoryA.id, role: 'participant', bib: `QR-${suffix}`,
    display_name: 'RLS QR Tracker',
  });
  resources.loginBibs.push(trackerQr.bib);

  const tokenA = await login(emailA);
  const tokenB = await login(emailB);
  const tokenAdmin = await login(emailAdmin);
  const participantPin = `Participant-${suffix}`;
  const provisionParticipant = await request('/rest/v1/rpc/provision_participant_access', {
    method: 'POST', body: JSON.stringify({ p_tracker_id: trackerA.id, p_pin: participantPin }),
  }, tokenAdmin);
  const qrActivationToken = `${randomUUID()}-${randomUUID()}`;
  const qrPin = `QrParticipant-${suffix}`;
  const provisionQrParticipant = await request('/rest/v1/rpc/provision_participant_access', {
    method: 'POST', body: JSON.stringify({ p_tracker_id: trackerQr.id, p_pin: 'unused-inactive-pin', p_activation_token: qrActivationToken }),
  }, tokenAdmin);
  const invalidQrActivation = await functionRequest('participant-activate', { activation_token: 'not-a-valid-activation-token', pin: qrPin });
  const validQrActivation = await functionRequest('participant-activate', { activation_token: qrActivationToken, pin: qrPin });
  const consumedQrActivation = await functionRequest('participant-activate', { activation_token: qrActivationToken, pin: qrPin });
  const qrParticipantLogin = await functionRequest('participant-login', { bib: trackerQr.bib, pin: qrPin });
  const qrParticipantToken = qrParticipantLogin.body?.access_token;
  const qrParticipantIdentity = qrParticipantToken
    ? await request('/auth/v1/user', { method: 'GET' }, qrParticipantToken)
    : { response: { ok: false }, body: null };
  if (qrParticipantIdentity.response.ok && qrParticipantIdentity.body?.id) resources.users.push(qrParticipantIdentity.body.id);
  const invalidParticipantLogin = await functionRequest('participant-login', { bib: trackerA.bib, pin: 'wrong-pin' });
  const validParticipantLogin = await functionRequest('participant-login', { bib: trackerA.bib, pin: participantPin });
  const participantToken = validParticipantLogin.body?.access_token;
  const participantIdentity = participantToken
    ? await request('/auth/v1/user', { method: 'GET' }, participantToken)
    : { response: { ok: false }, body: null };
  if (participantIdentity.response.ok && participantIdentity.body?.id) resources.users.push(participantIdentity.body.id);
  const ownEvent = await selectWithUser('event', `id=eq.${eventA.id}`, tokenA);
  const otherEvent = await selectWithUser('event', `id=eq.${eventB.id}`, tokenA);
  const ownTracker = await selectWithUser('tracker', `id=eq.${trackerA.id}`, tokenA);
  const unassignedTracker = await selectWithUser('tracker', `id=eq.${trackerA.id}`, tokenB);
  const participantOwnTracker = participantToken
    ? await selectWithUser('tracker', `id=eq.${trackerA.id}`, participantToken) : [];
  const participantOwnEvent = participantToken
    ? await selectWithUser('event', `id=eq.${eventA.id}`, participantToken) : [];
  const participantOtherEvent = participantToken
    ? await selectWithUser('event', `id=eq.${eventB.id}`, participantToken) : [];
  const staffSnapshot = await request('/rest/v1/rpc/get_race_control_snapshot', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenA);
  const crossEventSnapshot = await request('/rest/v1/rpc/get_race_control_snapshot', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenB);
  const fieldWorkspace = await request('/rest/v1/rpc/get_field_checkpoint_workspace', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenA);
  const crossEventFieldWorkspace = await request('/rest/v1/rpc/get_field_checkpoint_workspace', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenB);
  const checkpointVerification = await request('/rest/v1/rpc/verify_checkpoint_manually', {
    method: 'POST', body: JSON.stringify({ p_tracker_id: trackerA.id, p_checkpoint_id: checkpointA.id }),
  }, tokenA);
  const crossEventCheckpointVerification = await request('/rest/v1/rpc/verify_checkpoint_manually', {
    method: 'POST', body: JSON.stringify({ p_tracker_id: trackerA.id, p_checkpoint_id: checkpointA.id }),
  }, tokenB);
  const participantImport = await request('/rest/v1/rpc/import_event_participants', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id, p_rows: [{ bib: `IMP-${suffix}`, display_name: 'Imported Participant', category_id: categoryA.id }] }),
  }, tokenA);
  const crossEventParticipantImport = await request('/rest/v1/rpc/import_event_participants', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id, p_rows: [{ bib: `DENY-${suffix}`, display_name: 'Denied Participant', category_id: categoryA.id }] }),
  }, tokenB);

  const deviceA = await insert('tracking_device', { imei: `RLS-IMEI-${suffix}`, protocol: 'http_json' });
  resources.devices.push(deviceA.id);
  const assignment = await request('/rest/v1/rpc/assign_tracking_device', {
    method: 'POST', body: JSON.stringify({ p_tracker_id: trackerA.id, p_device_id: deviceA.id, p_reason: 'RLS integration test' }),
  }, tokenA);
  const staffSnapshotWithDevice = await request('/rest/v1/rpc/get_race_control_snapshot', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenA);
  const deviceSecret = `DeviceSecret-${randomUUID()}-${randomUUID()}`;
  const credentialProvision = await request('/rest/v1/rpc/provision_device_ingestion_secret', {
    method: 'POST', body: JSON.stringify({ p_device_id: deviceA.id, p_secret: deviceSecret }),
  }, tokenA);
  const crossEventCredentialProvision = await request('/rest/v1/rpc/provision_device_ingestion_secret', {
    method: 'POST', body: JSON.stringify({ p_device_id: deviceA.id, p_secret: deviceSecret }),
  }, tokenB);
  const credentialAsStaff = await request(
    `/rest/v1/device_ingestion_credential?select=*&device_id=eq.${deviceA.id}`,
    { method: 'GET' },
    tokenA,
  );
  const alertA = await insert('operational_alert', {
    event_id: eventA.id, tracker_id: trackerA.id, kind: 'off_route', severity: 'warning', message: 'RLS test alert',
  });
  const assignmentAlert = await insert('operational_alert', {
    event_id: eventA.id, tracker_id: trackerA.id, kind: 'telemetry_delay', severity: 'info', message: 'RLS assignment alert',
  });
  const selfAlertAssignment = await request('/rest/v1/rpc/assign_operational_alert_to_self', {
    method: 'POST', body: JSON.stringify({ p_alert_id: assignmentAlert.id, p_note: 'claimed by integration test' }),
  }, tokenA);
  const crossEventAlertAssignment = await request('/rest/v1/rpc/assign_operational_alert_to_self', {
    method: 'POST', body: JSON.stringify({ p_alert_id: assignmentAlert.id }),
  }, tokenB);
  const alertTransition = await request('/rest/v1/rpc/transition_operational_alert', {
    method: 'POST', body: JSON.stringify({ p_alert_id: alertA.id, p_next_state: 'acknowledged', p_note: 'ack by integration test' }),
  }, tokenA);
  const operatorPublication = await request('/rest/v1/rpc/set_category_result_state', {
    method: 'POST', body: JSON.stringify({ p_category_id: categoryA.id, p_state: 'official' }),
  }, tokenA);
  const officialPublication = await request('/rest/v1/rpc/set_category_result_state', {
    method: 'POST', body: JSON.stringify({ p_category_id: categoryA.id, p_state: 'official' }),
  }, tokenAdmin);
  const officialResultExport = await request('/rest/v1/rpc/get_official_category_results', {
    method: 'POST', body: JSON.stringify({ p_category_id: categoryA.id }),
  }, tokenA);
  const crossEventResultExport = await request('/rest/v1/rpc/get_official_category_results', {
    method: 'POST', body: JSON.stringify({ p_category_id: categoryA.id }),
  }, tokenB);
  const reopenedPublication = await request('/rest/v1/rpc/set_category_result_state', {
    method: 'POST', body: JSON.stringify({ p_category_id: categoryA.id, p_state: 'provisional' }),
  }, tokenAdmin);
  await insert('location_update', {
    tracker_id: trackerA.id, device_id: deviceA.id,
    position: 'SRID=4326;POINT(106.827153 -6.175392)', latitude: -6.175392, longitude: 106.827153,
    recorded_at: new Date(Date.now() - 180_000).toISOString(), ingestion_delay_seconds: 180,
  });
  const publicTracking = await request('/rest/v1/rpc/get_public_event_tracking', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenB);
  const publicRoutes = await request('/rest/v1/rpc/get_public_event_routes', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenB);
  const rawLocationAsUnassignedUser = await selectWithUser('location_update', `tracker_id=eq.${trackerA.id}`, tokenB);
  await insert('public_tracking_privacy_zone', {
    event_id: eventA.id, name: 'RLS private zone',
    zone: 'SRID=4326;POLYGON((106.826 -6.176,106.828 -6.176,106.828 -6.174,106.826 -6.174,106.826 -6.176))',
  });
  const publicTrackingAfterZone = await request('/rest/v1/rpc/get_public_event_tracking', {
    method: 'POST', body: JSON.stringify({ p_event_id: eventA.id }),
  }, tokenB);
  const participantHelp = participantToken ? await request('/rest/v1/rpc/request_participant_help', {
    method: 'POST', body: JSON.stringify({ p_kind: 'emergency_medical', p_message: 'RLS participant help test' }),
  }, participantToken) : { response: { ok: false }, body: null };
  const participantConsent = participantToken ? await request('/rest/v1/rpc/set_participant_location_consent', {
    method: 'POST', body: JSON.stringify({ p_consented: true, p_policy_version: 'test' }),
  }, participantToken) : { response: { ok: false }, body: null };
  const participantLocation = participantToken ? await request('/rest/v1/rpc/submit_participant_location', {
    method: 'POST', body: JSON.stringify({ p_latitude: -6.1751, p_longitude: 106.8271, p_accuracy_m: 8, p_speed_kmh: 12, p_recorded_at: new Date().toISOString() }),
  }, participantToken) : { response: { ok: false }, body: null };

  assert(ownEvent.length === 1, 'User event-assigned tidak dapat membaca event sendiri.');
  assert(otherEvent.length === 0, 'User event-assigned dapat membaca event lain.');
  assert(ownTracker.length === 1, 'User event-assigned tidak dapat membaca tracker event sendiri.');
  assert(unassignedTracker.length === 0, 'User tanpa assignment dapat membaca tracker event lain.');
  assert(provisionParticipant.response.ok, `Super admin gagal memprovision akses peserta: ${provisionParticipant.response.status} ${JSON.stringify(provisionParticipant.body)}`);
  assert(provisionQrParticipant.response.ok, 'Super admin gagal memprovision QR activation peserta.');
  assert(invalidQrActivation.response.status === 401, 'QR token invalid tidak ditolak.');
  assert(validQrActivation.response.ok && validQrActivation.body?.activated === true, 'QR token valid gagal mengaktivasi peserta.');
  assert(consumedQrActivation.response.status === 401, 'QR token yang sudah dipakai masih dapat dipakai ulang.');
  assert(qrParticipantLogin.response.ok && qrParticipantToken, 'Peserta QR yang sudah aktif gagal login dengan PIN baru.');
  assert(invalidParticipantLogin.response.status === 401, 'Login peserta dengan PIN salah tidak ditolak.');
  assert(validParticipantLogin.response.ok && participantToken, `Login peserta valid tidak menghasilkan sesi: ${validParticipantLogin.response.status} ${JSON.stringify(validParticipantLogin.body)}`);
  assert(participantOwnTracker.length === 1 && participantOwnEvent.length === 1, 'Sesi peserta tidak dapat membaca data sendiri.');
  assert(participantOtherEvent.length === 0, 'Sesi peserta dapat membaca event lain.');
  assert(staffSnapshot.response.ok && staffSnapshot.body?.trackers?.length === 2, 'Operator event gagal membaca snapshot Race Control sendiri.');
  assert(staffSnapshot.body?.routes?.length === 1
    && staffSnapshot.body.routes[0]?.geometry?.type === 'LineString'
    && staffSnapshot.body.routes[0]?.checkpoints?.length === 1,
  'Snapshot Race Control tidak memuat rute dan checkpoint event.');
  assert(!crossEventSnapshot.response.ok, 'Operator lintas event dapat membaca snapshot Race Control.');
  assert(fieldWorkspace.response.ok && fieldWorkspace.body?.trackers?.length === 2 && fieldWorkspace.body?.checkpoints?.length === 1, 'Staff event gagal membaca workspace checkpoint sendiri.');
  assert(!crossEventFieldWorkspace.response.ok, 'Operator lintas event dapat membaca workspace checkpoint.');
  assert(checkpointVerification.response.ok && checkpointVerification.body?.verified_by === userA, 'Operator event gagal memverifikasi checkpoint manual.');
  assert(!crossEventCheckpointVerification.response.ok, 'Operator lintas event dapat memverifikasi checkpoint.');
  assert(participantImport.response.ok && participantImport.body?.accepted === 1, 'Operator event gagal mengimpor peserta valid.');
  assert(!crossEventParticipantImport.response.ok, 'Operator lintas event dapat mengimpor peserta.');
  assert(assignment.response.ok && assignment.body?.state === 'active', 'Assignment device atomik gagal.');
  assert(staffSnapshotWithDevice.response.ok
    && staffSnapshotWithDevice.body?.trackers?.find((tracker) => tracker.id === trackerA.id)?.deviceIdentifier === deviceA.imei,
  'Snapshot Race Control tidak memuat identifier device aktif.');
  assert(credentialProvision.response.ok, 'Operator event gagal memprovision secret device yang ter-assign.');
  assert(!crossEventCredentialProvision.response.ok, 'Operator lintas event dapat mengubah secret device.');
  assert(!credentialAsStaff.response.ok, 'Staff dapat membaca hash credential device lewat Data API.');
  assert(alertTransition.response.ok && alertTransition.body?.state === 'acknowledged', 'Transition alert gagal.');
  assert(selfAlertAssignment.response.ok && selfAlertAssignment.body?.assigned_to === userA
    && selfAlertAssignment.body?.state === 'in_progress', 'Operator event gagal mengambil ownership alert.');
  assert(!crossEventAlertAssignment.response.ok, 'Operator lintas event dapat mengambil ownership alert.');
  assert(!operatorPublication.response.ok, 'Operator dapat mempublikasikan hasil official.');
  assert(officialPublication.response.ok && officialPublication.body?.finalized_state === 'official', 'Super admin gagal mempublikasikan hasil official.');
  assert(officialPublication.body?.finalized_by === superAdmin, 'Publikasi official tidak mencatat super admin pelaksana.');
  assert(officialResultExport.response.ok && officialResultExport.body?.state === 'official' && officialResultExport.body?.approved_by === 'RLS Test Super Admin', 'Staff event gagal export hasil Official beserta approver.');
  assert(!crossEventResultExport.response.ok, 'Operator lintas event dapat export hasil Official.');
  assert(reopenedPublication.response.ok && reopenedPublication.body?.finalized_state === 'provisional', 'Super admin gagal membuka kembali hasil official.');
  assert(reopenedPublication.body?.revision === officialPublication.body?.revision + 1, 'Reopen hasil official tidak menaikkan revision.');
  assert(publicTracking.response.ok && publicTracking.body?.length === 1, 'Public projection tidak mengembalikan peserta event publik yang opt-in.');
  assert(publicRoutes.response.ok && publicRoutes.body?.length === 1 && publicRoutes.body[0]?.geometry?.type === 'LineString', 'Public projection tidak mengembalikan GeoJSON route event publik.');
  assert(publicTracking.body[0]?.latitude === -6.175 && publicTracking.body[0]?.longitude === 106.827, 'Public projection tidak membulatkan lokasi sesuai policy.');
  assert(rawLocationAsUnassignedUser.length === 0, 'User tanpa assignment dapat membaca raw location publik.');
  assert(publicTrackingAfterZone.response.ok && publicTrackingAfterZone.body?.length === 0, 'Privacy zone tidak menyembunyikan lokasi pada public projection.');
  assert(participantHelp.response.ok && participantHelp.body?.severity === 'critical', 'Sesi peserta gagal mengirim bantuan emergency.');
  assert(participantConsent.response.ok && participantConsent.body?.consented_at, 'Sesi peserta gagal merekam consent lokasi.');
  assert(participantLocation.response.ok && participantLocation.body?.tracker_id === trackerA.id, 'Sesi peserta gagal mengirim lokasi sendiri.');
  console.log('RLS remote integration: PASS (event scope, operations, results, public privacy, participant session, and QR activation).');
} finally {
  await cleanup();
}
