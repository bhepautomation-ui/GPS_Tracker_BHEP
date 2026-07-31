import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { submitParticipantLocation } from './supabase';

export const PARTICIPANT_LOCATION_TASK = 'gps-tracker-participant-location';

// Task must be global for Expo background execution. Samples are never retained or claimed delivered
// before an authenticated participant ingestion contract exists and has been field-tested.
TaskManager.defineTask(PARTICIPANT_LOCATION_TASK, async ({ data, error }) => {
  if (error) return;
  const locations = (data as { locations?: Location.LocationObject[] } | undefined)?.locations ?? [];
  const location = locations.at(-1);
  if (!location) return;
  await submitParticipantLocation({
    latitude: location.coords.latitude, longitude: location.coords.longitude,
    accuracy: location.coords.accuracy, speed: location.coords.speed, timestamp: location.timestamp,
  });
});

export async function enableParticipantLocation() {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') return { error: 'Izin lokasi saat aplikasi digunakan diperlukan.' };
  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== 'granted') return { error: 'Izin lokasi latar belakang belum diberikan.' };
  if (!await Location.hasStartedLocationUpdatesAsync(PARTICIPANT_LOCATION_TASK)) {
    await Location.startLocationUpdatesAsync(PARTICIPANT_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 30_000,
      distanceInterval: 25,
      pausesUpdatesAutomatically: true,
      foregroundService: { notificationTitle: 'GPS Tracker aktif', notificationBody: 'Lokasi dibaca untuk keselamatan event.' },
    });
  }
  return { error: null };
}

export async function disableParticipantLocation() {
  if (await Location.hasStartedLocationUpdatesAsync(PARTICIPANT_LOCATION_TASK)) await Location.stopLocationUpdatesAsync(PARTICIPANT_LOCATION_TASK);
}
