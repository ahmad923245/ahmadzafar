/**
 * ScanSafe - Type Definitions
 * All TypeScript interfaces and types used throughout the app
 */

// Scan category types based on content
export type ScanCategory =
  | 'URL'
  | 'TEXT'
  | 'PHONE'
  | 'EMAIL'
  | 'WIFI'
  | 'CONTACT'
  | 'PRODUCT'
  | 'SMS'
  | 'GEO'
  | 'CALENDAR'
  | 'UNKNOWN';

// Supported barcode/QR formats
export type CodeFormat =
  | 'qr'
  | 'ean-13'
  | 'ean-8'
  | 'upc-a'
  | 'upc-e'
  | 'code-128'
  | 'code-39'
  | 'code-93'
  | 'codabar'
  | 'itf'
  | 'pdf417'
  | 'aztec'
  | 'data-matrix'
  | 'unknown';

// Single scan record
export interface ScanRecord {
  id: string;
  content: string;
  category: ScanCategory;
  format: CodeFormat;
  timestamp: number;
  isFavorite: boolean;
  metadata?: ScanMetadata;
}

// Parsed metadata for different scan types
export interface ScanMetadata {
  // URL
  url?: string;
  domain?: string;

  // Phone
  phoneNumber?: string;

  // Email
  email?: string;
  subject?: string;
  body?: string;

  // WiFi
  ssid?: string;
  password?: string;
  encryption?: string;
  hidden?: boolean;

  // Contact (vCard)
  name?: string;
  organization?: string;
  title?: string;
  phones?: string[];
  emails?: string[];
  addresses?: string[];

  // SMS
  smsNumber?: string;
  smsBody?: string;

  // Geo
  latitude?: number;
  longitude?: number;

  // Calendar
  eventTitle?: string;
  eventStart?: string;
  eventEnd?: string;
  eventLocation?: string;

  // Product
  productCode?: string;
  productType?: string;
}

// App settings
export interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoOpenLinks: boolean;
  saveToHistory: boolean;
  showPreview: boolean;
}

// Theme mode
export type ThemeMode = 'light' | 'dark' | 'system';

// Theme colors interface
export interface ThemeColors {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  icon: string;
  placeholder: string;
  overlay: string;
  scanOverlay: string;
  tabBar: string;
  tabBarInactive: string;
}

// Navigation param list
export type RootStackParamList = {
  MainTabs: undefined;
  ScanDetail: { scan: ScanRecord };
};

export type MainTabParamList = {
  Scanner: undefined;
  History: undefined;
  Settings: undefined;
};

// Filter options for history
export type HistoryFilter = 'all' | ScanCategory | 'favorites';

// Sort options for history
export type HistorySortOption = 'newest' | 'oldest' | 'alphabetical';

// Action button type for scan detail
export interface ActionButton {
  id: string;
  icon: string;
  label: string;
  color?: string;
  onPress: () => void;
}

// Export format
export type ExportFormat = 'csv' | 'json';

// Permission status
export type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'unavailable' | 'limited';

// Camera state
export interface CameraState {
  isActive: boolean;
  flashEnabled: boolean;
  hasPermission: boolean;
  isScanning: boolean;
}
