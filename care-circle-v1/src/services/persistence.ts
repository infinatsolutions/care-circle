import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CareCircleState } from '@/domain/types';

const STORAGE_KEY = 'care-circle-v1/state';
let memoryFallback: string | null = null;

export async function loadPersistedState(): Promise<Partial<CareCircleState> | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const value = raw ?? memoryFallback;
    return value ? (JSON.parse(value) as Partial<CareCircleState>) : null;
  } catch (error) {
    console.warn('Care Circle persistence load fell back to memory.', error);
    return memoryFallback ? (JSON.parse(memoryFallback) as Partial<CareCircleState>) : null;
  }
}

export async function savePersistedState(state: CareCircleState): Promise<void> {
  const serialized = JSON.stringify(state);
  memoryFallback = serialized;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.warn('Care Circle persistence save fell back to memory.', error);
  }
}

export async function clearPersistedState(): Promise<void> {
  memoryFallback = null;
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Care Circle persistence clear fell back to memory.', error);
  }
}
