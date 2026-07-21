import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable } from 'react-native';

// Landing sementara — dua alur login (spec: knowledge/Components/Mobile-App.md).
// TODO: aktivasi QR/link, login BIB+PIN, peta real-time, off-route warning,
// leaderboard, chat & tombol darurat, mode panitia (checkpoint scan).
export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.brand}>GPS Tracker</Text>
      <Text style={styles.subtitle}>Jakarta UCC · Event Bersepeda</Text>

      <Pressable style={[styles.btn, styles.primary]}>
        <Text style={[styles.btnText, styles.btnTextPrimary]}>Masuk sebagai Peserta (BIB + PIN)</Text>
      </Pressable>
      <Pressable style={styles.btn}>
        <Text style={styles.btnText}>Masuk sebagai Panitia Lapangan</Text>
      </Pressable>

      <Text style={styles.consent}>
        Aplikasi melacak lokasi latar belakang selama event. Data lokasi & chat
        dihapus 30 hari setelah event selesai.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0e12', alignItems: 'center', justifyContent: 'center', padding: 24 },
  brand: { color: '#e6e8ee', fontSize: 32, fontWeight: '700' },
  subtitle: { color: '#8b90a0', fontSize: 14, marginTop: 4, marginBottom: 40 },
  btn: { width: '100%', paddingVertical: 16, borderRadius: 12, backgroundColor: '#1c1f28', alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#262a35' },
  primary: { backgroundColor: '#22d3ee', borderColor: '#22d3ee' },
  btnText: { color: '#e6e8ee', fontWeight: '600', fontSize: 15 },
  btnTextPrimary: { color: '#0d0e12' },
  consent: { color: '#6b7280', fontSize: 12, textAlign: 'center', marginTop: 40, lineHeight: 18 },
});
