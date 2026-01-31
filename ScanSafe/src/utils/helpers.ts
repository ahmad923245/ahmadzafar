/**
 * ScanSafe - Helper Utilities
 * General helper functions used throughout the app
 */

import { Linking, Vibration, Platform } from 'react-native';
import Share from 'react-native-share';
import { ScanRecord, ExportFormat } from '../types';
import { VIBRATION_PATTERNS } from '../constants';

/**
 * Format timestamp to readable date string
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) {
    return 'Just now';
  } else if (diffMins < 60) {
    return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}

/**
 * Format timestamp to full date/time string
 */
export function formatFullDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Open URL in browser
 */
export async function openURL(url: string): Promise<void> {
  try {
    let formattedUrl = url;
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }
    const supported = await Linking.canOpenURL(formattedUrl);
    if (supported) {
      await Linking.openURL(formattedUrl);
    } else {
      console.warn('Cannot open URL:', formattedUrl);
    }
  } catch (error) {
    console.error('Error opening URL:', error);
    throw error;
  }
}

/**
 * Make phone call
 */
export async function makePhoneCall(phoneNumber: string): Promise<void> {
  try {
    const url = `tel:${phoneNumber}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  } catch (error) {
    console.error('Error making phone call:', error);
    throw error;
  }
}

/**
 * Send SMS
 */
export async function sendSMS(phoneNumber: string, body?: string): Promise<void> {
  try {
    let url = `sms:${phoneNumber}`;
    if (body) {
      url += Platform.OS === 'ios' ? `&body=${encodeURIComponent(body)}` : `?body=${encodeURIComponent(body)}`;
    }
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
}

/**
 * Send email
 */
export async function sendEmail(email: string, subject?: string, body?: string): Promise<void> {
  try {
    let url = `mailto:${email}`;
    const params: string[] = [];
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (body) params.push(`body=${encodeURIComponent(body)}`);
    if (params.length > 0) {
      url += '?' + params.join('&');
    }
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

/**
 * Open WhatsApp with phone number
 */
export async function openWhatsApp(phoneNumber: string): Promise<void> {
  try {
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
    const url = `whatsapp://send?phone=${cleanNumber}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      // Fall back to web WhatsApp
      await openURL(`https://wa.me/${cleanNumber}`);
    }
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
    throw error;
  }
}

/**
 * Open maps with coordinates
 */
export async function openMaps(latitude: number, longitude: number): Promise<void> {
  try {
    const url = Platform.select({
      ios: `maps://maps.apple.com/?ll=${latitude},${longitude}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}`,
    });
    if (url) {
      await Linking.openURL(url);
    }
  } catch (error) {
    console.error('Error opening maps:', error);
    throw error;
  }
}

/**
 * Share content
 */
export async function shareContent(title: string, message: string, url?: string): Promise<void> {
  try {
    const shareOptions: any = {
      title,
      message: url ? `${message}\n${url}` : message,
    };
    if (url) {
      shareOptions.url = url;
    }
    await Share.open(shareOptions);
  } catch (error) {
    // User cancelled share
    if ((error as any)?.message !== 'User did not share') {
      console.error('Error sharing:', error);
    }
  }
}

/**
 * Trigger haptic feedback / vibration
 */
export function triggerVibration(type: 'success' | 'error' | 'notification' = 'success'): void {
  try {
    Vibration.vibrate(VIBRATION_PATTERNS[type]);
  } catch (error) {
    console.error('Error triggering vibration:', error);
  }
}

/**
 * Export scans to CSV format
 */
export function exportToCSV(scans: ScanRecord[]): string {
  const headers = ['ID', 'Content', 'Category', 'Format', 'Timestamp', 'Favorite'];
  const rows = scans.map(scan => [
    scan.id,
    `"${scan.content.replace(/"/g, '""')}"`,
    scan.category,
    scan.format,
    new Date(scan.timestamp).toISOString(),
    scan.isFavorite ? 'Yes' : 'No',
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

/**
 * Export scans to JSON format
 */
export function exportToJSON(scans: ScanRecord[]): string {
  return JSON.stringify(scans, null, 2);
}

/**
 * Export history to file and share
 */
export async function exportHistory(scans: ScanRecord[], format: ExportFormat = 'csv'): Promise<void> {
  try {
    const content = format === 'csv' ? exportToCSV(scans) : exportToJSON(scans);
    const filename = `scansafe_history_${Date.now()}.${format}`;

    await Share.open({
      title: 'Export Scan History',
      message: 'ScanSafe History Export',
      filename,
      type: format === 'csv' ? 'text/csv' : 'application/json',
      url: `data:${format === 'csv' ? 'text/csv' : 'application/json'};base64,${btoa(content)}`,
    });
  } catch (error) {
    if ((error as any)?.message !== 'User did not share') {
      console.error('Error exporting history:', error);
      throw error;
    }
  }
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<void> {
  const { default: Clipboard } = await import('@react-native-clipboard/clipboard');
  Clipboard.setString(text);
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Check if string is valid URL
 */
export function isValidURL(str: string): boolean {
  try {
    new URL(str.startsWith('http') ? str : `https://${str}`);
    return true;
  } catch {
    return false;
  }
}

/**
 * Group scans by date
 */
export function groupScansByDate(scans: ScanRecord[]): Record<string, ScanRecord[]> {
  const groups: Record<string, ScanRecord[]> = {};

  for (const scan of scans) {
    const date = new Date(scan.timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let key: string;
    if (date.toDateString() === today.toDateString()) {
      key = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      key = 'Yesterday';
    } else {
      key = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(scan);
  }

  return groups;
}

/**
 * Search scans by query
 */
export function searchScans(scans: ScanRecord[], query: string): ScanRecord[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return scans;

  return scans.filter(scan => {
    const content = scan.content.toLowerCase();
    const category = scan.category.toLowerCase();
    return content.includes(lowerQuery) || category.includes(lowerQuery);
  });
}
