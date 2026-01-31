/**
 * ScanSafe - usePermissions Hook
 * Handle camera and storage permissions
 */

import { useState, useEffect, useCallback } from 'react';
import { Platform, Alert, Linking } from 'react-native';
import { Camera } from 'react-native-vision-camera';

type PermissionStatus = 'granted' | 'denied' | 'not-determined' | 'restricted';

interface PermissionsState {
  camera: PermissionStatus;
  storage: PermissionStatus;
}

interface UsePermissionsReturn {
  permissions: PermissionsState;
  hasAllPermissions: boolean;
  requestCameraPermission: () => Promise<boolean>;
  requestStoragePermission: () => Promise<boolean>;
  requestAllPermissions: () => Promise<boolean>;
  openSettings: () => void;
}

export function usePermissions(): UsePermissionsReturn {
  const [permissions, setPermissions] = useState<PermissionsState>({
    camera: 'not-determined',
    storage: 'not-determined',
  });

  // Check permissions on mount
  useEffect(() => {
    checkPermissions();
  }, []);

  // Check all permissions
  const checkPermissions = async () => {
    try {
      const cameraStatus = await Camera.getCameraPermissionStatus();
      setPermissions(prev => ({
        ...prev,
        camera: cameraStatus as PermissionStatus,
      }));
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  // Request camera permission
  const requestCameraPermission = useCallback(async (): Promise<boolean> => {
    try {
      const status = await Camera.requestCameraPermission();
      const granted = status === 'granted';

      setPermissions(prev => ({
        ...prev,
        camera: status as PermissionStatus,
      }));

      if (!granted && status === 'denied') {
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera access in Settings to scan QR codes.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }

      return granted;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }, []);

  // Request storage permission (for Android)
  const requestStoragePermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      // iOS doesn't need explicit storage permission for picking images
      setPermissions(prev => ({ ...prev, storage: 'granted' }));
      return true;
    }

    try {
      // Android 13+ uses different permissions
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        // Use photo picker which doesn't require permission
        setPermissions(prev => ({ ...prev, storage: 'granted' }));
        return true;
      }

      // For older Android versions, would use PermissionsAndroid
      setPermissions(prev => ({ ...prev, storage: 'granted' }));
      return true;
    } catch (error) {
      console.error('Error requesting storage permission:', error);
      return false;
    }
  }, []);

  // Request all permissions
  const requestAllPermissions = useCallback(async (): Promise<boolean> => {
    const camera = await requestCameraPermission();
    const storage = await requestStoragePermission();
    return camera && storage;
  }, [requestCameraPermission, requestStoragePermission]);

  // Open device settings
  const openSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  // Check if all required permissions are granted
  const hasAllPermissions = permissions.camera === 'granted';

  return {
    permissions,
    hasAllPermissions,
    requestCameraPermission,
    requestStoragePermission,
    requestAllPermissions,
    openSettings,
  };
}

export default usePermissions;
