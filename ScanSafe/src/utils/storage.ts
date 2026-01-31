/**
 * ScanSafe - Storage Utility
 * Handles AsyncStorage operations for scan history and settings
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScanRecord, AppSettings, ThemeMode } from '../types';
import { STORAGE_KEYS, DEFAULT_SETTINGS, MAX_HISTORY_ITEMS } from '../constants';

/**
 * Save scan history to storage
 */
export async function saveScanHistory(scans: ScanRecord[]): Promise<void> {
  try {
    // Limit history size
    const limitedScans = scans.slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(limitedScans));
  } catch (error) {
    console.error('Error saving scan history:', error);
    throw error;
  }
}

/**
 * Load scan history from storage
 */
export async function loadScanHistory(): Promise<ScanRecord[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SCAN_HISTORY);
    if (data) {
      return JSON.parse(data) as ScanRecord[];
    }
    return [];
  } catch (error) {
    console.error('Error loading scan history:', error);
    return [];
  }
}

/**
 * Add a single scan to history
 */
export async function addScanToHistory(scan: ScanRecord): Promise<ScanRecord[]> {
  try {
    const existingScans = await loadScanHistory();
    const updatedScans = [scan, ...existingScans].slice(0, MAX_HISTORY_ITEMS);
    await saveScanHistory(updatedScans);
    return updatedScans;
  } catch (error) {
    console.error('Error adding scan to history:', error);
    throw error;
  }
}

/**
 * Delete a scan from history
 */
export async function deleteScanFromHistory(scanId: string): Promise<ScanRecord[]> {
  try {
    const existingScans = await loadScanHistory();
    const updatedScans = existingScans.filter(scan => scan.id !== scanId);
    await saveScanHistory(updatedScans);
    return updatedScans;
  } catch (error) {
    console.error('Error deleting scan from history:', error);
    throw error;
  }
}

/**
 * Update a scan in history
 */
export async function updateScanInHistory(updatedScan: ScanRecord): Promise<ScanRecord[]> {
  try {
    const existingScans = await loadScanHistory();
    const updatedScans = existingScans.map(scan =>
      scan.id === updatedScan.id ? updatedScan : scan
    );
    await saveScanHistory(updatedScans);
    return updatedScans;
  } catch (error) {
    console.error('Error updating scan in history:', error);
    throw error;
  }
}

/**
 * Clear all scan history
 */
export async function clearScanHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.SCAN_HISTORY);
  } catch (error) {
    console.error('Error clearing scan history:', error);
    throw error;
  }
}

/**
 * Toggle favorite status of a scan
 */
export async function toggleScanFavorite(scanId: string): Promise<ScanRecord[]> {
  try {
    const existingScans = await loadScanHistory();
    const updatedScans = existingScans.map(scan =>
      scan.id === scanId ? { ...scan, isFavorite: !scan.isFavorite } : scan
    );
    await saveScanHistory(updatedScans);
    return updatedScans;
  } catch (error) {
    console.error('Error toggling scan favorite:', error);
    throw error;
  }
}

/**
 * Save app settings to storage
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

/**
 * Load app settings from storage
 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save theme mode to storage
 */
export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
  } catch (error) {
    console.error('Error saving theme mode:', error);
    throw error;
  }
}

/**
 * Load theme mode from storage
 */
export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const mode = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
    if (mode && ['light', 'dark', 'system'].includes(mode)) {
      return mode as ThemeMode;
    }
    return 'system';
  } catch (error) {
    console.error('Error loading theme mode:', error);
    return 'system';
  }
}

/**
 * Check if first launch
 */
export async function isFirstLaunch(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.FIRST_LAUNCH);
    if (value === null) {
      await AsyncStorage.setItem(STORAGE_KEYS.FIRST_LAUNCH, 'false');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking first launch:', error);
    return false;
  }
}

/**
 * Clear all app data
 */
export async function clearAllData(): Promise<void> {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.error('Error clearing all data:', error);
    throw error;
  }
}
