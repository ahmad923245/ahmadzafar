/**
 * ScanSafe - Scan Parser Utility
 * Parses scanned content and extracts metadata based on type
 */

import { ScanCategory, ScanMetadata, CodeFormat } from '../types';
import { PATTERNS } from '../constants';

/**
 * Detect the category of scanned content
 */
export function detectScanCategory(content: string): ScanCategory {
  const trimmed = content.trim();

  // Check for vCard (Contact)
  if (PATTERNS.VCARD.test(trimmed)) {
    return 'CONTACT';
  }

  // Check for Calendar event
  if (PATTERNS.VEVENT.test(trimmed)) {
    return 'CALENDAR';
  }

  // Check for WiFi
  if (PATTERNS.WIFI.test(trimmed)) {
    return 'WIFI';
  }

  // Check for Geo location
  if (PATTERNS.GEO.test(trimmed)) {
    return 'GEO';
  }

  // Check for SMS
  if (PATTERNS.SMS.test(trimmed)) {
    return 'SMS';
  }

  // Check for Phone
  if (PATTERNS.PHONE.test(trimmed)) {
    return 'PHONE';
  }

  // Check for Email
  if (PATTERNS.EMAIL.test(trimmed)) {
    return 'EMAIL';
  }

  // Check for URL
  if (PATTERNS.URL.test(trimmed) || PATTERNS.URL_RELAXED.test(trimmed)) {
    return 'URL';
  }

  // Check for Product barcodes (EAN/UPC)
  if (PATTERNS.EAN.test(trimmed) || PATTERNS.UPC.test(trimmed)) {
    return 'PRODUCT';
  }

  // Default to TEXT
  return 'TEXT';
}

/**
 * Parse vCard content
 */
function parseVCard(content: string): Partial<ScanMetadata> {
  const metadata: Partial<ScanMetadata> = {
    phones: [],
    emails: [],
    addresses: [],
  };

  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const [key, ...valueParts] = line.split(':');
    const value = valueParts.join(':');

    if (key.startsWith('FN') || key.startsWith('N')) {
      if (!metadata.name) {
        metadata.name = value.replace(/;/g, ' ').trim();
      }
    } else if (key.startsWith('ORG')) {
      metadata.organization = value.replace(/;/g, ' ').trim();
    } else if (key.startsWith('TITLE')) {
      metadata.title = value;
    } else if (key.startsWith('TEL')) {
      metadata.phones?.push(value);
    } else if (key.startsWith('EMAIL')) {
      metadata.emails?.push(value);
    } else if (key.startsWith('ADR')) {
      metadata.addresses?.push(value.replace(/;/g, ', ').trim());
    }
  }

  return metadata;
}

/**
 * Parse WiFi content
 */
function parseWiFi(content: string): Partial<ScanMetadata> {
  const metadata: Partial<ScanMetadata> = {};

  // Format: WIFI:T:WPA;S:NetworkName;P:Password;H:true;;
  const ssidMatch = content.match(/S:([^;]*)/);
  const passwordMatch = content.match(/P:([^;]*)/);
  const encryptionMatch = content.match(/T:([^;]*)/);
  const hiddenMatch = content.match(/H:([^;]*)/);

  if (ssidMatch) metadata.ssid = ssidMatch[1];
  if (passwordMatch) metadata.password = passwordMatch[1];
  if (encryptionMatch) metadata.encryption = encryptionMatch[1];
  if (hiddenMatch) metadata.hidden = hiddenMatch[1].toLowerCase() === 'true';

  return metadata;
}

/**
 * Parse URL content
 */
function parseURL(content: string): Partial<ScanMetadata> {
  let url = content.trim();

  // Add protocol if missing
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  try {
    const urlObj = new URL(url);
    return {
      url,
      domain: urlObj.hostname,
    };
  } catch {
    return { url: content };
  }
}

/**
 * Parse Email content
 */
function parseEmail(content: string): Partial<ScanMetadata> {
  const metadata: Partial<ScanMetadata> = {};

  if (content.toLowerCase().startsWith('mailto:')) {
    const mailtoUrl = content.substring(7);
    const [email, params] = mailtoUrl.split('?');
    metadata.email = email;

    if (params) {
      const searchParams = new URLSearchParams(params);
      metadata.subject = searchParams.get('subject') || undefined;
      metadata.body = searchParams.get('body') || undefined;
    }
  } else {
    metadata.email = content;
  }

  return metadata;
}

/**
 * Parse Phone content
 */
function parsePhone(content: string): Partial<ScanMetadata> {
  let phone = content;

  if (phone.toLowerCase().startsWith('tel:')) {
    phone = phone.substring(4);
  }

  return {
    phoneNumber: phone.replace(/\s/g, ''),
  };
}

/**
 * Parse SMS content
 */
function parseSMS(content: string): Partial<ScanMetadata> {
  const match = content.match(/^smsto:([^:]+):?(.*)$/i);

  if (match) {
    return {
      smsNumber: match[1],
      smsBody: match[2] || '',
    };
  }

  return {};
}

/**
 * Parse Geo content
 */
function parseGeo(content: string): Partial<ScanMetadata> {
  const match = content.match(/^geo:(-?\d+\.?\d*),(-?\d+\.?\d*)/i);

  if (match) {
    return {
      latitude: parseFloat(match[1]),
      longitude: parseFloat(match[2]),
    };
  }

  return {};
}

/**
 * Parse Product barcode content
 */
function parseProduct(content: string): Partial<ScanMetadata> {
  const code = content.trim();
  let productType = 'Unknown';

  if (/^\d{13}$/.test(code)) {
    productType = 'EAN-13';
  } else if (/^\d{8}$/.test(code)) {
    productType = 'EAN-8';
  } else if (/^\d{12}$/.test(code)) {
    productType = 'UPC-A';
  }

  return {
    productCode: code,
    productType,
  };
}

/**
 * Parse scanned content and extract metadata
 */
export function parseScanContent(content: string, category: ScanCategory): ScanMetadata {
  switch (category) {
    case 'CONTACT':
      return parseVCard(content);
    case 'WIFI':
      return parseWiFi(content);
    case 'URL':
      return parseURL(content);
    case 'EMAIL':
      return parseEmail(content);
    case 'PHONE':
      return parsePhone(content);
    case 'SMS':
      return parseSMS(content);
    case 'GEO':
      return parseGeo(content);
    case 'PRODUCT':
      return parseProduct(content);
    default:
      return {};
  }
}

/**
 * Convert scanner format to our CodeFormat type
 */
export function normalizeCodeFormat(format: string): CodeFormat {
  const formatMap: Record<string, CodeFormat> = {
    'QR_CODE': 'qr',
    'qr': 'qr',
    'EAN_13': 'ean-13',
    'ean-13': 'ean-13',
    'EAN_8': 'ean-8',
    'ean-8': 'ean-8',
    'UPC_A': 'upc-a',
    'upc-a': 'upc-a',
    'UPC_E': 'upc-e',
    'upc-e': 'upc-e',
    'CODE_128': 'code-128',
    'code-128': 'code-128',
    'CODE_39': 'code-39',
    'code-39': 'code-39',
    'CODE_93': 'code-93',
    'code-93': 'code-93',
    'CODABAR': 'codabar',
    'codabar': 'codabar',
    'ITF': 'itf',
    'itf': 'itf',
    'PDF_417': 'pdf417',
    'pdf417': 'pdf417',
    'AZTEC': 'aztec',
    'aztec': 'aztec',
    'DATA_MATRIX': 'data-matrix',
    'data-matrix': 'data-matrix',
  };

  return formatMap[format] || 'unknown';
}

/**
 * Generate a unique ID for scan records
 */
export function generateScanId(): string {
  return `scan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get display text for a scan (truncated if needed)
 */
export function getScanDisplayText(content: string, maxLength: number = 50): string {
  if (content.length <= maxLength) {
    return content;
  }
  return content.substring(0, maxLength - 3) + '...';
}
