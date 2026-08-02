import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { activateParticipant, getParticipantLocationConsent, loadFieldCheckpointWorkspace, loadMyStaffAssignments, loadParticipantSnapshot, requestParticipantEmergency, setParticipantLocationConsent, signInParticipant, supabase, verifyFieldCheckpoint, type FieldWorkspace, type ParticipantSnapshot, type StaffEventAssignment } from './lib/supabase';
import { disableParticipantLocation, enableParticipantLocation } from './lib/locationTracking';

type Screen = 'welcome' | 'home' | 'route' | 'help' | 'profile' | 'staff' | 'activation';

const eventName = 'Event tracking';

function StatusPill({ label, tone = 'success' }: { label: string; tone?: 'success' | 'warning' | 'danger' | 'info' }) {
  return <Text style={[styles.pill, styles[`pill_${tone}`]]}>{label}</Text>;
}

function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.headerTitle}>{title}</Text>
      {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [helpSent, setHelpSent] = useState(false);
  const [helpError, setHelpError] = useState<string | null>(null);
  const [bib, setBib] = useState('');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [entryMode, setEntryMode] = useState<'participant' | 'staff'>('participant');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [participant, setParticipant] = useState<ParticipantSnapshot | null>(null);

  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => { if (data.session) setScreen('home'); });
  }, []);

  useEffect(() => { if (screen === 'home') void loadParticipantSnapshot().then(setParticipant); }, [screen]);

  const login = async () => {
    if (!bib.trim() || !pin) { setLoginError('Enter your BIB and PIN.'); return; }
    setLoggingIn(true); setLoginError(null);
    try {
      const result = await signInParticipant(bib.trim(), pin);
      if (result.error) setLoginError(result.error); else setScreen('home');
    } catch { setLoginError('Connection is unavailable. Check your network and try again.'); }
    finally { setLoggingIn(false); }
  };

  const loginStaff = async () => {
    if (!staffEmail.trim() || !staffPassword) { setLoginError('Enter your staff email and password.'); return; }
    if (!supabase) { setLoginError('Connection configuration is not available.'); return; }
    setLoggingIn(true); setLoginError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: staffEmail.trim(), password: staffPassword });
      if (error || !data.user) { setLoginError('Invalid staff email or password.'); return; }
      const { data: staff } = await supabase.from('app_user').select('id,role').eq('id', data.user.id).maybeSingle();
      if (!staff || !['super_admin', 'admin_event', 'field_staff', 'operator'].includes(staff.role)) { await supabase.auth.signOut(); setLoginError('This account does not have staff access.'); return; }
      setScreen('staff');
    } catch { setLoginError('Connection is unavailable. Check your network and try again.'); }
    finally { setLoggingIn(false); }
  };

  const sendEmergency = async () => {
    setHelpError(null); setScreen('help');
    try {
      const result = await requestParticipantEmergency();
      if (result.error) setHelpError(result.error); else { setHelpSent(true); setScreen('help'); }
    } catch { setHelpError('Connection is unavailable. Contact staff through the emergency channel.'); }
  };

  const openEmergency = () => {
    Alert.alert(
      'Send emergency assistance?',
      'Race Control will receive the latest available location. Do not use this flow for non-emergency information.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send assistance', style: 'destructive', onPress: () => { void sendEmergency(); } },
      ],
    );
  };

  if (screen === 'welcome') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.welcome}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>GT</Text></View>
          <Text accessibilityRole="header" style={styles.brand}>GPS Tracker</Text>
          <Text style={styles.event}>{eventName}</Text>
          <Text style={styles.welcomeCopy}>Monitor your route, checkpoints, and status throughout the event.</Text>

          {entryMode === 'participant' ? <><TextInput accessibilityLabel="BIB number" value={bib} onChangeText={setBib} autoCapitalize="characters" placeholder="BIB number" placeholderTextColor="#64748B" style={styles.input} /><TextInput accessibilityLabel="Participant PIN" value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" placeholder="PIN" placeholderTextColor="#64748B" style={styles.input} /></> : <><TextInput accessibilityLabel="Staff email" value={staffEmail} onChangeText={setStaffEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="Staff email" placeholderTextColor="#64748B" style={styles.input} /><TextInput accessibilityLabel="Staff password" value={staffPassword} onChangeText={setStaffPassword} secureTextEntry placeholder="Password" placeholderTextColor="#64748B" style={styles.input} /></>}
          {loginError ? <Text accessibilityRole="alert" style={styles.loginError}>{loginError}</Text> : null}
          <Pressable accessibilityRole="button" accessibilityLabel={entryMode === 'participant' ? 'Sign in as participant' : 'Sign in as staff'} disabled={loggingIn} onPress={() => void (entryMode === 'participant' ? login() : loginStaff())} style={[styles.button, styles.buttonPrimary, loggingIn && styles.buttonDisabled]}>
            <Text style={styles.buttonPrimaryText}>{loggingIn ? 'Checking access…' : entryMode === 'participant' ? 'Sign in as Participant' : 'Sign in as Staff'}</Text>
            <Text style={styles.buttonHint}>{entryMode === 'participant' ? 'BIB + PIN' : 'Email + password'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Switch sign-in type" onPress={() => { setEntryMode(entryMode === 'participant' ? 'staff' : 'participant'); setLoginError(null); }} style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonSecondaryText}>{entryMode === 'participant' ? 'Sign in as Field Staff' : 'Sign in as Participant'}</Text>
          </Pressable>
          {entryMode === 'participant' && <Pressable accessibilityRole="button" accessibilityLabel="Activate participant with QR" onPress={() => setScreen('activation')} style={[styles.button, styles.buttonSecondary]}><Text style={styles.buttonSecondaryText}>Activate with QR</Text></Pressable>}

          <View style={styles.privacyCard}>
            <Text style={styles.privacyTitle}>Location privacy</Text>
            <Text style={styles.privacyText}>Location is used during the event for operational safety. Connection status and the latest location are always labelled.</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const content = (() => {
    switch (screen) {
      case 'route':
        return <RouteScreen participant={participant} />;
      case 'help':
        return <HelpScreen sent={helpSent} error={helpError} onEmergency={openEmergency} />;
      case 'profile':
        return <ProfileScreen onSignOut={() => { setHelpSent(false); setScreen('welcome'); }} />;
      case 'staff':
        return <StaffScreen onSignOut={() => { void supabase?.auth.signOut(); setScreen('welcome'); }} />;
      case 'activation':
        return <ActivationScreen onDone={() => setScreen('welcome')} />;
      default:
        return <HomeScreen participant={participant} onEmergency={openEmergency} onRoute={() => setScreen('route')} />;
    }
  })();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.app}>{content}</View>
      {screen !== 'staff' && screen !== 'activation' && <View accessibilityRole="tablist" style={styles.tabBar}>
        {([
          ['home', 'Status'],
          ['route', 'Route'],
          ['help', 'Help'],
          ['profile', 'Profile'],
        ] as [Screen, string][]).map(([target, label]) => (
          <Pressable key={target} accessibilityRole="tab" accessibilityState={{ selected: screen === target }} accessibilityLabel={label} onPress={() => setScreen(target)} style={[styles.tab, screen === target && styles.tabActive]}>
            <Text style={[styles.tabText, screen === target && styles.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>}
    </SafeAreaView>
  );
}

function ActivationScreen({ onDone }: { onDone: () => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const activate = async () => { const result = await activateParticipant(token, pin); setMessage(result.error ?? 'Aktivasi berhasil. Silakan masuk dengan BIB + PIN.'); };
  if (!permission?.granted) return <View style={styles.scroll}><AppHeader title="QR activation" /><Text style={styles.muted}>Camera access is required to scan the participant activation QR.</Text><Pressable accessibilityRole="button" onPress={() => void requestPermission()} style={[styles.button, styles.buttonPrimary]}><Text style={styles.buttonPrimaryText}>Allow camera</Text></Pressable><Pressable accessibilityRole="button" onPress={onDone} style={[styles.button, styles.buttonSecondary]}><Text style={styles.buttonSecondaryText}>Back</Text></Pressable></View>;
  return <ScrollView contentContainerStyle={styles.scroll}><AppHeader title="QR activation" subtitle="Scan the token and create a PIN" /><CameraView style={styles.camera} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => setToken(data)} /><Text style={styles.muted}>{token ? 'QR read. Enter a PIN to activate.' : 'Point the camera at the activation QR.'}</Text><TextInput accessibilityLabel="New PIN" value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" placeholder="PIN, minimum 6 characters" placeholderTextColor="#64748B" style={styles.input} /><Pressable accessibilityRole="button" onPress={() => void activate()} style={[styles.button, styles.buttonPrimary]}><Text style={styles.buttonPrimaryText}>Activate participant</Text></Pressable>{message ? <Text accessibilityRole="alert" style={styles.muted}>{message}</Text> : null}<Pressable accessibilityRole="button" onPress={onDone} style={[styles.button, styles.buttonSecondary]}><Text style={styles.buttonSecondaryText}>Back</Text></Pressable></ScrollView>;
}

function StaffScreen({ onSignOut }: { onSignOut: () => void }) {
  const [assignments, setAssignments] = useState<StaffEventAssignment[]>([]);
  const [workspace, setWorkspace] = useState<FieldWorkspace | null>(null);
  const [bibLookup, setBibLookup] = useState('');
  const [fieldMessage, setFieldMessage] = useState<string | null>(null);
  useEffect(() => { void loadMyStaffAssignments().then(setAssignments); }, []);
  useEffect(() => { if (assignments[0]) void loadFieldCheckpointWorkspace(assignments[0].eventId).then(setWorkspace); }, [assignments]);
  const verify = async (checkpointId: string) => {
    const tracker = workspace?.trackers.find((item) => item.bib.toLowerCase() === bibLookup.trim().toLowerCase());
    if (!tracker) { setFieldMessage('BIB was not found in your assigned event.'); return; }
    const result = await verifyFieldCheckpoint(tracker.id, checkpointId); setFieldMessage(result.error ?? `Checkpoint diverifikasi untuk BIB ${tracker.bib}.`);
  };
  return <ScrollView contentContainerStyle={styles.scroll}>
    <AppHeader title="Field Staff" subtitle="Tasks within your event assignment" />
    <View style={styles.connectionRow}><StatusPill label="Staff session active" tone="info" /><Text style={styles.muted}>Data is limited to your event scope</Text></View>
    {assignments.length ? assignments.map((assignment) => <View key={assignment.eventId} style={styles.card}><Text style={styles.cardTitle}>Event assignment</Text><Text style={styles.muted}>Role: {assignment.role} · Event: {assignment.eventId.slice(0, 8)}</Text></View>) : <View style={styles.card}><Text style={styles.cardTitle}>No event assignment</Text><Text style={styles.muted}>Race Control must assign you to an event before checkpoint or incident tasks can be shown.</Text></View>}
    {workspace?.checkpoints.length ? <View style={styles.card}><Text style={styles.cardTitle}>Checkpoint verification</Text><TextInput accessibilityLabel="Participant BIB" value={bibLookup} onChangeText={setBibLookup} autoCapitalize="characters" placeholder="Enter or scan BIB" placeholderTextColor="#64748B" style={styles.input} />{workspace.checkpoints.map((checkpoint) => <Pressable key={checkpoint.id} accessibilityRole="button" onPress={() => void verify(checkpoint.id)} style={[styles.button, styles.buttonPrimary]}><Text style={styles.buttonPrimaryText}>Verify {checkpoint.sequence} · {checkpoint.name}</Text></Pressable>)}{fieldMessage ? <Text accessibilityRole="alert" style={styles.muted}>{fieldMessage}</Text> : null}</View> : <View style={styles.card}><Text style={styles.cardTitle}>Checkpoint verification</Text><Text style={styles.muted}>Checkpoints will be available once you have a valid event assignment.</Text></View>}
    <Pressable accessibilityRole="button" accessibilityLabel="Sign out of staff account" onPress={onSignOut} style={[styles.button, styles.buttonSecondary]}><Text style={styles.buttonSecondaryText}>Sign out</Text></Pressable>
  </ScrollView>;
}

function HomeScreen({ participant, onEmergency, onRoute }: { participant: ParticipantSnapshot | null; onEmergency: () => void; onRoute: () => void }) {
  return <ScrollView contentContainerStyle={styles.scroll}>
    <AppHeader title="Status Saya" subtitle={eventName} />
    {participant ? <>
      <View style={styles.connectionRow}><StatusPill label="Sesi aktif" tone="success" /></View>
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>PESERTA</Text><Text style={styles.bib}>BIB {participant.bib} · {participant.name}</Text>
        <Text style={styles.heroValue}>{participant.progress != null ? `${Math.round(participant.progress * 100)}%` : '—'}</Text><Text style={styles.mutedLight}>Progres rute · {(participant.distanceM / 1000).toFixed(1)} km ditempuh</Text>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${participant.progress != null ? Math.round(participant.progress * 100) : 0}%` }]} /></View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Buka peta dan rute saya" onPress={onRoute} style={styles.mapCard}>
        <View><Text style={styles.mapTitle}>My map</Text><Text style={styles.mapCopy}>{participant.lastPosition ? 'Lokasi terakhir tersedia' : 'Lokasi belum tersedia'}</Text></View>
        <Text style={styles.mapArrow}>›</Text>
        {participant.lastPosition && Platform.OS !== 'web' ? <MapView pointerEvents="none" style={styles.miniMap} initialRegion={{ ...participant.lastPosition, latitudeDelta: .012, longitudeDelta: .012 }}><Polyline coordinates={participant.routePoints} strokeColor="#1D4ED8" strokeWidth={4} /><Marker coordinate={participant.lastPosition} title="Latest location" /></MapView> : null}
      </Pressable>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Checkpoint berikutnya</Text>
      <View style={styles.card}><View style={styles.rowBetween}><View><Text style={styles.cardTitle}>{participant.nextCheckpoint ? `Checkpoint · ${participant.nextCheckpoint}` : 'Checkpoint berikutnya belum tersedia'}</Text><Text style={styles.muted}>Detail jarak tersedia saat lokasi diperbarui</Text></View><StatusPill label="Aktif" tone="info" /></View></View>
    </> : <View style={styles.card}>
      <Text style={styles.cardTitle}>Data belum tersedia</Text>
      <Text style={styles.muted}>Status, progres, lokasi, dan checkpoint muncul setelah sesi peserta aktif dan data tracking tersedia. Tidak ada angka atau identitas yang ditampilkan sebelum itu.</Text>
    </View>}
    <Pressable accessibilityRole="button" accessibilityLabel="Send emergency assistance" onPress={onEmergency} style={styles.emergencyButton}><Text style={styles.emergencyText}>Emergency assistance</Text><Text style={styles.emergencyHint}>Send your latest location to Race Control</Text></Pressable>
  </ScrollView>;
}

function RouteScreen({ participant }: { participant: ParticipantSnapshot | null }) {
  const nativePosition = participant?.lastPosition ?? null;
  const nativeRoutePoints = participant?.routePoints ?? [];
  const hasNativeRoute = Platform.OS !== 'web' && nativePosition !== null && nativeRoutePoints.length > 1;
  return <ScrollView contentContainerStyle={styles.scroll}>
    <AppHeader title="My route" subtitle={participant ? 'Rute kategori Anda' : 'Rute belum tersedia'} />
    <View style={styles.routeMap}>
      {hasNativeRoute && nativePosition ? <MapView pointerEvents="none" style={styles.routeNativeMap} initialRegion={{ ...nativePosition, latitudeDelta: .04, longitudeDelta: .04 }}>
        <Polyline coordinates={nativeRoutePoints} strokeColor="#1D4ED8" strokeWidth={4} />
        <Marker coordinate={nativePosition} title="Latest location" />
      </MapView> : <Text style={styles.routeMapLabel}>The route will appear once location and route data are available.</Text>}
    </View>
    <Text accessibilityRole="header" style={styles.sectionTitle}>Checkpoint & cut-off</Text>
    <View style={styles.card}><Text style={styles.muted}>{participant?.nextCheckpoint
      ? `Checkpoint berikutnya: ${participant.nextCheckpoint}. Daftar checkpoint dan cut-off lengkap tampil saat data rute tersedia.`
      : 'Daftar checkpoint dan cut-off tampil setelah data rute peserta tersedia. Tidak ada checkpoint contoh yang ditampilkan.'}</Text></View>
  </ScrollView>;
}

function HelpScreen({ sent, error, onEmergency }: { sent: boolean; error: string | null; onEmergency: () => void }) {
  return <ScrollView contentContainerStyle={styles.scroll}>
    <AppHeader title="Help" subtitle="Connected to Race Control" />
    {sent ? <View style={styles.successCard}><Text style={styles.successTitle}>Assistance request sent</Text><Text style={styles.successCopy}>Race Control received your latest location. Stay in a safe place and follow staff instructions.</Text></View> : <View style={styles.card}><Text style={styles.cardTitle}>Need help?</Text><Text style={styles.muted}>For an emergency, send a request immediately. The available location will be included.</Text></View>}
    {error ? <Text accessibilityRole="alert" style={styles.loginError}>{error}</Text> : null}
    <Pressable accessibilityRole="button" accessibilityLabel="Send emergency assistance to Race Control" onPress={onEmergency} style={styles.emergencyButton}><Text style={styles.emergencyText}>{sent ? 'Send emergency update' : 'Emergency assistance'}</Text><Text style={styles.emergencyHint}>No form required</Text></Pressable>
    <View style={styles.card}><Text style={styles.cardTitle}>Staff contact</Text><Text style={styles.muted}>Use the staff contact number shared by the organiser if the app connection is lost.</Text><StatusPill label="App connection active" /></View>
  </ScrollView>;
}

function ProfileScreen({ onSignOut }: { onSignOut: () => void }) {
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [consentActive, setConsentActive] = useState<boolean | null>(null);
  useEffect(() => { void getParticipantLocationConsent().then(setConsentActive); }, []);
  const enableLocation = async () => {
    try { const consent = await setParticipantLocationConsent(true); if (consent.error) { setLocationMessage(consent.error); return; } setConsentActive(true); const result = await enableParticipantLocation(); setLocationMessage(result.error ?? 'Consent saved and background location is active.'); }
    catch { setLocationMessage('Location cannot be enabled on this device.'); }
  };
  return <ScrollView contentContainerStyle={styles.scroll}>
    <AppHeader title="Profile & privacy" />
    <View style={styles.card}><Text style={styles.cardTitle}>Rina Putri · BIB 101</Text><Text style={styles.muted}>Kategori 44 km · Jakarta UCC</Text></View>
    <View style={styles.card}><Text style={styles.cardTitle}>Location status</Text><Text style={styles.muted}>Location is only sent after consent is recorded and device permission is granted.</Text><StatusPill label={consentActive ? 'Consent active' : consentActive === false ? 'Consent required' : 'Checking consent'} tone={consentActive ? 'success' : 'warning'} /></View>
    <Pressable accessibilityRole="button" accessibilityLabel="Enable background location" onPress={() => void enableLocation()} style={[styles.button, styles.buttonPrimary]}><Text style={styles.buttonPrimaryText}>Enable location during the event</Text></Pressable>
    {locationMessage ? <Text accessibilityRole="alert" style={styles.muted}>{locationMessage}</Text> : null}
    <Pressable accessibilityRole="button" accessibilityLabel="Sign out of participant account" onPress={() => { void (async () => { await disableParticipantLocation(); await setParticipantLocationConsent(false); await supabase?.auth.signOut(); onSignOut(); })(); }} style={[styles.button, styles.buttonSecondary]}><Text style={styles.buttonSecondaryText}>Sign out</Text></Pressable>
  </ScrollView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F6F8FB' }, app: { flex: 1 }, scroll: { padding: 20, paddingBottom: 32, gap: 14 }, welcome: { flex: 1, justifyContent: 'center', padding: 24, gap: 14 }, camera: { height: 300, borderRadius: 14, overflow: 'hidden' }, brandMark: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#0F766E', alignItems: 'center', justifyContent: 'center' }, brandMarkText: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' }, brand: { color: '#0F172A', fontSize: 32, fontWeight: '800', marginTop: 8 }, event: { color: '#475569', fontSize: 15 }, welcomeCopy: { color: '#334155', fontSize: 16, lineHeight: 24, marginBottom: 18 }, input: { backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderWidth: 1, borderRadius: 12, color: '#0F172A', fontSize: 16, minHeight: 52, paddingHorizontal: 14 }, loginError: { color: '#B91C1C', fontSize: 14, fontWeight: '600' }, buttonDisabled: { opacity: .65 }, header: { gap: 3, marginBottom: 2 }, headerTitle: { color: '#0F172A', fontSize: 28, fontWeight: '800' }, headerSubtitle: { color: '#475569', fontSize: 14 }, connectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '700', overflow: 'hidden' }, pill_success: { backgroundColor: '#DCFCE7', color: '#166534' }, pill_warning: { backgroundColor: '#FEF3C7', color: '#92400E' }, pill_danger: { backgroundColor: '#FEE2E2', color: '#991B1B' }, pill_info: { backgroundColor: '#DBEAFE', color: '#1D4ED8' }, heroCard: { backgroundColor: '#0F766E', borderRadius: 14, padding: 20, gap: 5 }, eyebrow: { color: '#CCFBF1', fontSize: 12, fontWeight: '800', letterSpacing: .8 }, bib: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' }, heroValue: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', marginTop: 10 }, mutedLight: { color: '#CCFBF1', fontSize: 14 }, progressTrack: { height: 8, borderRadius: 999, backgroundColor: '#115E59', marginTop: 12, overflow: 'hidden' }, progressFill: { width: '42%', height: '100%', backgroundColor: '#FFFFFF', borderRadius: 999 }, mapCard: { minHeight: 138, backgroundColor: '#E0F2FE', borderRadius: 14, padding: 18, overflow: 'hidden', justifyContent: 'space-between' }, miniMap: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 76, opacity: .88 }, mapTitle: { color: '#0F172A', fontSize: 18, fontWeight: '800' }, mapCopy: { color: '#475569', marginTop: 4 }, mapArrow: { position: 'absolute', right: 18, top: 16, color: '#0F766E', fontSize: 30, zIndex: 2 }, mapRoute: { position: 'absolute', left: 20, right: 20, bottom: 18, flexDirection: 'row', alignItems: 'center' }, mapPin: { width: 14, height: 14, backgroundColor: '#B91C1C', borderRadius: 7 }, mapLine: { flex: 1, height: 5, backgroundColor: '#1D4ED8', marginHorizontal: 6, borderRadius: 99 }, mapCheckpoint: { width: 18, height: 18, backgroundColor: '#FFFFFF', borderWidth: 4, borderColor: '#1D4ED8', borderRadius: 9 }, sectionTitle: { color: '#0F172A', fontSize: 18, fontWeight: '800', marginTop: 6 }, card: { gap: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, padding: 16 }, rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, cardTitle: { color: '#0F172A', fontSize: 16, fontWeight: '700' }, muted: { color: '#475569', fontSize: 14, lineHeight: 20 }, emergencyButton: { backgroundColor: '#B91C1C', borderRadius: 14, padding: 18, gap: 4 }, emergencyText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' }, emergencyHint: { color: '#FEE2E2', fontSize: 13 }, button: { width: '100%', borderRadius: 12, padding: 16, alignItems: 'center', gap: 3 }, buttonPrimary: { backgroundColor: '#0F766E' }, buttonSecondary: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1' }, buttonPrimaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' }, buttonSecondaryText: { color: '#0F172A', fontSize: 16, fontWeight: '700' }, buttonHint: { color: '#CCFBF1', fontSize: 12 }, privacyCard: { marginTop: 16, gap: 5, borderLeftWidth: 3, borderLeftColor: '#0F766E', paddingLeft: 12 }, privacyTitle: { color: '#0F172A', fontWeight: '800' }, privacyText: { color: '#475569', lineHeight: 20 }, routeMap: { height: 220, backgroundColor: '#E0F2FE', borderRadius: 14, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', padding: 24 }, routeNativeMap: { ...StyleSheet.absoluteFill }, routeMapLabel: { color: '#334155', textAlign: 'center', lineHeight: 20 }, checkpointRow: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 10 }, checkpointDot: { width: 16, height: 16, borderRadius: 8, borderColor: '#94A3B8', borderWidth: 3 }, checkpointDone: { borderColor: '#15803D', backgroundColor: '#DCFCE7' }, successCard: { gap: 8, backgroundColor: '#DCFCE7', borderColor: '#86EFAC', borderWidth: 1, borderRadius: 14, padding: 18 }, successTitle: { color: '#166534', fontSize: 17, fontWeight: '800' }, successCopy: { color: '#166534', lineHeight: 20 }, tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 8, paddingTop: 8, paddingBottom: 10 }, tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, tabActive: { backgroundColor: '#CCFBF1' }, tabText: { color: '#475569', fontSize: 12, fontWeight: '700' }, tabTextActive: { color: '#115E59' },
});
