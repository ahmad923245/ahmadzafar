/**
 * ScanSafe - Constants
 * All constant values, colors, and configuration used throughout the app
 */

import { ThemeColors, AppSettings } from '../types';

// App information
export const APP_INFO = {
  name: 'ScanSafe',
  version: '1.0.0',
  description: 'Professional QR Code & Barcode Scanner',
  developer: 'ScanSafe Team',
  supportEmail: 'support@scansafe.app',
} as const;

// Storage keys
export const STORAGE_KEYS = {
  SCAN_HISTORY: '@scansafe/scan_history',
  SETTINGS: '@scansafe/settings',
  THEME_MODE: '@scansafe/theme_mode',
  FIRST_LAUNCH: '@scansafe/first_launch',
} as const;

// Light theme colors
export const LIGHT_THEME: ThemeColors = {
  primary: '#2563eb',
  secondary: '#10b981',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  background: '#f8fafc',
  surface: '#ffffff',
  card: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  border: '#e2e8f0',
  icon: '#64748b',
  placeholder: '#94a3b8',
  overlay: 'rgba(0, 0, 0, 0.5)',
  scanOverlay: 'rgba(0, 0, 0, 0.6)',
  tabBar: '#ffffff',
  tabBarInactive: '#94a3b8',
};

// Dark theme colors
export const DARK_THEME: ThemeColors = {
  primary: '#3b82f6',
  secondary: '#34d399',
  success: '#4ade80',
  warning: '#fbbf24',
  error: '#f87171',
  background: '#0f172a',
  surface: '#1e293b',
  card: '#1e293b',
  text: '#f1f5f9',
  textSecondary: '#94a3b8',
  border: '#334155',
  icon: '#94a3b8',
  placeholder: '#64748b',
  overlay: 'rgba(0, 0, 0, 0.7)',
  scanOverlay: 'rgba(0, 0, 0, 0.7)',
  tabBar: '#1e293b',
  tabBarInactive: '#64748b',
};

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  vibrationEnabled: true,
  autoOpenLinks: false,
  saveToHistory: true,
  showPreview: true,
};

// Scan category icons
export const CATEGORY_ICONS: Record<string, string> = {
  URL: 'link-variant',
  TEXT: 'text-box-outline',
  PHONE: 'phone-outline',
  EMAIL: 'email-outline',
  WIFI: 'wifi',
  CONTACT: 'account-box-outline',
  PRODUCT: 'barcode-scan',
  SMS: 'message-text-outline',
  GEO: 'map-marker-outline',
  CALENDAR: 'calendar-outline',
  UNKNOWN: 'qrcode',
};

// Scan category colors
export const CATEGORY_COLORS: Record<string, string> = {
  URL: '#3b82f6',
  TEXT: '#8b5cf6',
  PHONE: '#22c55e',
  EMAIL: '#f59e0b',
  WIFI: '#06b6d4',
  CONTACT: '#ec4899',
  PRODUCT: '#6366f1',
  SMS: '#14b8a6',
  GEO: '#ef4444',
  CALENDAR: '#a855f7',
  UNKNOWN: '#64748b',
};

// Category display names
export const CATEGORY_NAMES: Record<string, string> = {
  URL: 'Website Link',
  TEXT: 'Plain Text',
  PHONE: 'Phone Number',
  EMAIL: 'Email Address',
  WIFI: 'WiFi Network',
  CONTACT: 'Contact Card',
  PRODUCT: 'Product Barcode',
  SMS: 'SMS Message',
  GEO: 'Location',
  CALENDAR: 'Calendar Event',
  UNKNOWN: 'Unknown',
};

// Animation durations (ms)
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Layout constants
export const LAYOUT = {
  screenPadding: 16,
  cardPadding: 16,
  borderRadius: 12,
  borderRadiusSmall: 8,
  borderRadiusLarge: 16,
  iconSize: 24,
  iconSizeSmall: 20,
  iconSizeLarge: 32,
  buttonHeight: 48,
  inputHeight: 48,
  tabBarHeight: 60,
  scanFrameSize: 250,
} as const;

// Typography
export const TYPOGRAPHY = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 24, fontWeight: '600' as const, lineHeight: 30 },
  h3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 26 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 20 },
} as const;

// Supported barcode formats for the scanner
export const SUPPORTED_FORMATS = [
  'qr',
  'ean-13',
  'ean-8',
  'upc-a',
  'upc-e',
  'code-128',
  'code-39',
  'code-93',
  'codabar',
  'itf',
  'pdf417',
  'aztec',
  'data-matrix',
] as const;

// Regex patterns for content detection
export const PATTERNS = {
  URL: /^(https?:\/\/|www\.)[^\s]+$/i,
  URL_RELAXED: /(https?:\/\/[^\s]+)|(www\.[^\s]+)/i,
  EMAIL: /^mailto:([^\?]+)|^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/i,
  PHONE: /^tel:([+\d]+)|^(\+?[\d\s\-()]{7,})$/,
  SMS: /^smsto:([^:]+):?(.*)$/i,
  WIFI: /^WIFI:([^;]*;)*$/i,
  VCARD: /^BEGIN:VCARD/i,
  GEO: /^geo:(-?\d+\.?\d*),(-?\d+\.?\d*)/i,
  VEVENT: /^BEGIN:VEVENT/i,
  EAN: /^\d{8}$|^\d{13}$/,
  UPC: /^\d{12}$/,
} as const;

// Filter options for history
export const FILTER_OPTIONS = [
  { value: 'all', label: 'All Scans' },
  { value: 'favorites', label: 'Favorites' },
  { value: 'URL', label: 'URLs' },
  { value: 'TEXT', label: 'Text' },
  { value: 'PHONE', label: 'Phone' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'WIFI', label: 'WiFi' },
  { value: 'CONTACT', label: 'Contacts' },
  { value: 'PRODUCT', label: 'Products' },
] as const;

// Sort options for history
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'alphabetical', label: 'Alphabetical' },
] as const;

// Max items
export const MAX_HISTORY_ITEMS = 1000;
export const MAX_SEARCH_RESULTS = 50;

// Vibration patterns (ms)
export const VIBRATION_PATTERNS = {
  success: [0, 50],
  error: [0, 100, 50, 100],
  notification: [0, 30],
} as const;
