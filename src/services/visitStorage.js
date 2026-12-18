import AsyncStorage from '@react-native-async-storage/async-storage';
import {VISITS_STORAGE_KEY} from '../constants';

export async function loadVisits() {
  const serialized = await AsyncStorage.getItem(VISITS_STORAGE_KEY);
  if (!serialized) return [];

  try {
    const visits = JSON.parse(serialized);
    return Array.isArray(visits) ? visits : [];
  } catch {
    return [];
  }
}

export function saveVisits(visits) {
  return AsyncStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(visits));
}
