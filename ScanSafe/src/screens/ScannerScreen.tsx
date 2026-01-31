/**
 * ScanSafe - Scanner Screen
 * Main camera scanner screen with QR/barcode detection
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Vibration,
  Platform,
  Linking,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, useCameraDevices, useCameraPermission } from 'react-native-vision-camera';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary } from 'react-native-image-picker';

import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { useScan } from '../context/ScanContext';
import { IconButton, ScanOverlay, Modal, Button, Loading } from '../components';
import { RootStackParamList, ScanRecord } from '../types';
import { LAYOUT, TYPOGRAPHY, VIBRATION_PATTERNS } from '../constants';
import { triggerVibration } from '../utils/helpers';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ScannerScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDarkMode } = useTheme();
  const { settings } = useSettings();
  const { addScan } = useScan();
  const insets = useSafeAreaInsets();

  const [isActive, setIsActive] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [previewScan, setPreviewScan] = useState<ScanRecord | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const { hasPermission, requestPermission } = useCameraPermission();
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back');

  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Request camera permission on mount
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  // Activate camera when screen is focused
  useFocusEffect(
    useCallback(() => {
      setIsActive(true);
      setIsScanning(true);
      setLastScannedCode(null);

      return () => {
        setIsActive(false);
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
        }
      };
    }, [])
  );

  // Handle barcode detection
  const handleCodeScanned = useCallback(async (codes: any[]) => {
    if (!isScanning || codes.length === 0) return;

    const code = codes[0];
    const value = code.value || code.data;

    if (!value || value === lastScannedCode) return;

    // Prevent multiple scans of the same code
    setLastScannedCode(value);
    setIsScanning(false);

    // Haptic feedback
    if (settings.vibrationEnabled) {
      triggerVibration('success');
    }

    // Play sound if enabled
    if (settings.soundEnabled) {
      // Sound would be implemented here with a sound library
    }

    // Add scan to history
    const newScan = await addScan(value, code.type || code.format);

    // Show preview or navigate directly
    if (settings.showPreview) {
      setPreviewScan(newScan);
      setShowPreviewModal(true);
    } else {
      navigation.navigate('ScanDetail', { scan: newScan });
    }

    // Reset scanning after a delay
    scanTimeoutRef.current = setTimeout(() => {
      setIsScanning(true);
    }, 2000);
  }, [isScanning, lastScannedCode, settings, addScan, navigation]);

  // Handle gallery scan
  const handleGalleryScan = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
      });

      if (result.assets && result.assets.length > 0) {
        // Note: Actual QR scanning from image would require additional library
        // For now, show a message
        Alert.alert(
          'Gallery Scan',
          'Image QR scanning requires additional setup. Please use the camera to scan codes.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  }, []);

  // Handle preview action
  const handlePreviewAction = useCallback(() => {
    setShowPreviewModal(false);
    if (previewScan) {
      navigation.navigate('ScanDetail', { scan: previewScan });
    }
  }, [previewScan, navigation]);

  // Close preview and continue scanning
  const handleClosePreview = useCallback(() => {
    setShowPreviewModal(false);
    setPreviewScan(null);
    setIsScanning(true);
  }, []);

  // Toggle flashlight
  const handleFlashToggle = useCallback(() => {
    setFlashEnabled(prev => !prev);
  }, []);

  // Open settings for permission
  const openSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  // Render permission request screen
  if (!hasPermission) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <View style={styles.permissionContainer}>
          <Icon name="camera-off-outline" size={64} color={colors.textSecondary} />
          <Text style={[styles.permissionTitle, { color: colors.text }]}>
            Camera Access Required
          </Text>
          <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
            ScanSafe needs camera access to scan QR codes and barcodes.
          </Text>
          <Button
            title="Grant Permission"
            onPress={requestPermission}
            variant="primary"
            style={styles.permissionButton}
          />
          <Button
            title="Open Settings"
            onPress={openSettings}
            variant="outline"
            style={styles.permissionButton}
          />
        </View>
      </View>
    );
  }

  // Render no device screen
  if (!device) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Loading message="Initializing camera..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Camera */}
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        torch={flashEnabled ? 'on' : 'off'}
        // Note: Code scanning would be enabled with:
        // codeScanner={{
        //   codeTypes: ['qr', 'ean-13', 'ean-8', 'code-128', 'code-39'],
        //   onCodeScanned: handleCodeScanned,
        // }}
      />

      {/* Scan Overlay */}
      <ScanOverlay
        isScanning={isScanning}
        message={
          isScanning
            ? 'Position code within the frame'
            : 'Processing...'
        }
      />

      {/* Top Controls */}
      <View style={[styles.topControls, { top: insets.top + 16 }]}>
        <View style={styles.topLeft}>
          <Text style={styles.logoText}>ScanSafe</Text>
        </View>
        <View style={styles.topRight}>
          <IconButton
            icon={flashEnabled ? 'flashlight' : 'flashlight-off'}
            onPress={handleFlashToggle}
            variant="ghost"
            iconColor="#ffffff"
            backgroundColor="rgba(255,255,255,0.2)"
          />
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={[styles.bottomControls, { bottom: insets.bottom + 80 }]}>
        <IconButton
          icon="image-outline"
          onPress={handleGalleryScan}
          size="large"
          iconColor="#ffffff"
          backgroundColor="rgba(255,255,255,0.2)"
        />
        <Text style={styles.galleryText}>Gallery</Text>
      </View>

      {/* Preview Modal */}
      <Modal
        visible={showPreviewModal}
        onClose={handleClosePreview}
        title="Scan Result"
      >
        {previewScan && (
          <View>
            <Text
              style={[styles.previewContent, { color: colors.text }]}
              numberOfLines={5}
            >
              {previewScan.content}
            </Text>
            <Text style={[styles.previewCategory, { color: colors.primary }]}>
              {previewScan.category}
            </Text>
            <View style={styles.previewActions}>
              <Button
                title="View Details"
                onPress={handlePreviewAction}
                variant="primary"
                fullWidth
                style={styles.previewButton}
              />
              <Button
                title="Continue Scanning"
                onPress={handleClosePreview}
                variant="outline"
                fullWidth
              />
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionTitle: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight,
    marginTop: 24,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: TYPOGRAPHY.body.fontSize,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: TYPOGRAPHY.body.lineHeight,
  },
  permissionButton: {
    minWidth: 200,
    marginBottom: 12,
  },
  topControls: {
    position: 'absolute',
    left: LAYOUT.screenPadding,
    right: LAYOUT.screenPadding,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topLeft: {},
  topRight: {},
  logoText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  bottomControls: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  galleryText: {
    color: '#ffffff',
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginTop: 8,
    opacity: 0.8,
  },
  previewContent: {
    fontSize: TYPOGRAPHY.body.fontSize,
    lineHeight: TYPOGRAPHY.body.lineHeight,
    marginBottom: 8,
  },
  previewCategory: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    fontWeight: '600',
    marginBottom: 20,
  },
  previewActions: {},
  previewButton: {
    marginBottom: 12,
  },
});

export default ScannerScreen;
