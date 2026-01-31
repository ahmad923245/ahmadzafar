/**
 * ScanSafe - Settings Screen
 * App settings and preferences
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { useScan } from '../context/ScanContext';
import { Header, SettingItem, Card, Modal, Button } from '../components';
import { ThemeMode } from '../types';
import { LAYOUT, TYPOGRAPHY, APP_INFO } from '../constants';
import { clearAllData } from '../utils/storage';

export function SettingsScreen(): React.JSX.Element {
  const { colors, themeMode, setThemeMode, isDarkMode } = useTheme();
  const { settings, updateSettings, resetSettings } = useSettings();
  const { scans, clearHistory } = useScan();
  const insets = useSafeAreaInsets();

  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Get theme display name
  const getThemeDisplayName = (mode: ThemeMode): string => {
    switch (mode) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'system': return 'System';
    }
  };

  // Handle theme selection
  const handleThemeSelect = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
    setShowThemeModal(false);
  }, [setThemeMode]);

  // Handle clear data
  const handleClearData = useCallback(async () => {
    setShowResetModal(false);
    try {
      await clearAllData();
      await resetSettings();
      await clearHistory();
      Alert.alert('Success', 'All app data has been cleared.');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear app data.');
    }
  }, [resetSettings, clearHistory]);

  // Handle rate app
  const handleRateApp = useCallback(() => {
    // Replace with actual Play Store URL
    Linking.openURL('https://play.google.com/store/apps');
  }, []);

  // Handle share app
  const handleShareApp = useCallback(() => {
    // Would use Share API here
    Alert.alert('Share', 'Share functionality would open the share sheet.');
  }, []);

  // Handle privacy policy
  const handlePrivacyPolicy = useCallback(() => {
    Linking.openURL('https://scansafe.app/privacy');
  }, []);

  // Handle terms
  const handleTerms = useCallback(() => {
    Linking.openURL('https://scansafe.app/terms');
  }, []);

  // Handle support
  const handleSupport = useCallback(() => {
    Linking.openURL(`mailto:${APP_INFO.supportEmail}`);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Settings" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Scanning Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            SCANNING
          </Text>
          <Card padding={0} style={styles.sectionCard}>
            <SettingItem
              icon="vibrate"
              title="Vibration"
              subtitle="Vibrate on successful scan"
              type="toggle"
              value={settings.vibrationEnabled}
              onToggle={(value) => updateSettings({ vibrationEnabled: value })}
            />
            <SettingItem
              icon="volume-high"
              title="Sound"
              subtitle="Play sound on scan"
              type="toggle"
              value={settings.soundEnabled}
              onToggle={(value) => updateSettings({ soundEnabled: value })}
            />
            <SettingItem
              icon="eye-outline"
              title="Scan Preview"
              subtitle="Show preview before taking action"
              type="toggle"
              value={settings.showPreview}
              onToggle={(value) => updateSettings({ showPreview: value })}
            />
            <SettingItem
              icon="history"
              title="Save to History"
              subtitle="Automatically save scans"
              type="toggle"
              value={settings.saveToHistory}
              onToggle={(value) => updateSettings({ saveToHistory: value })}
              showBorder={false}
            />
          </Card>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            APPEARANCE
          </Text>
          <Card padding={0} style={styles.sectionCard}>
            <SettingItem
              icon={isDarkMode ? 'moon-waning-crescent' : 'white-balance-sunny'}
              title="Theme"
              subtitle="Choose your preferred theme"
              type="action"
              value={getThemeDisplayName(themeMode)}
              onPress={() => setShowThemeModal(true)}
              showBorder={false}
            />
          </Card>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            DATA
          </Text>
          <Card padding={0} style={styles.sectionCard}>
            <SettingItem
              icon="database-outline"
              title="Scan History"
              subtitle={`${scans.length} scans saved`}
              type="info"
              value={`${scans.length}`}
            />
            <SettingItem
              icon="delete-outline"
              title="Clear All Data"
              subtitle="Delete all scans and reset settings"
              type="action"
              onPress={() => setShowResetModal(true)}
              iconColor={colors.error}
              showBorder={false}
            />
          </Card>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            ABOUT
          </Text>
          <Card padding={0} style={styles.sectionCard}>
            <SettingItem
              icon="star-outline"
              title="Rate App"
              subtitle="Love ScanSafe? Rate us!"
              type="action"
              onPress={handleRateApp}
              iconColor={colors.warning}
            />
            <SettingItem
              icon="share-variant-outline"
              title="Share App"
              subtitle="Share with friends"
              type="action"
              onPress={handleShareApp}
            />
            <SettingItem
              icon="shield-check-outline"
              title="Privacy Policy"
              type="action"
              onPress={handlePrivacyPolicy}
            />
            <SettingItem
              icon="file-document-outline"
              title="Terms of Service"
              type="action"
              onPress={handleTerms}
            />
            <SettingItem
              icon="help-circle-outline"
              title="Support"
              subtitle={APP_INFO.supportEmail}
              type="action"
              onPress={handleSupport}
              showBorder={false}
            />
          </Card>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: colors.text }]}>
            {APP_INFO.name}
          </Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>
            Version {APP_INFO.version}
          </Text>
          <Text style={[styles.appDescription, { color: colors.textSecondary }]}>
            {APP_INFO.description}
          </Text>
        </View>
      </ScrollView>

      {/* Theme Modal */}
      <Modal
        visible={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        title="Choose Theme"
      >
        <View style={styles.themeOptions}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
            <SettingItem
              key={mode}
              icon={
                mode === 'light'
                  ? 'white-balance-sunny'
                  : mode === 'dark'
                    ? 'moon-waning-crescent'
                    : 'cellphone'
              }
              title={getThemeDisplayName(mode)}
              type="action"
              onPress={() => handleThemeSelect(mode)}
              value={themeMode === mode ? '✓' : undefined}
              showBorder={mode !== 'system'}
            />
          ))}
        </View>
      </Modal>

      {/* Reset Modal */}
      <Modal
        visible={showResetModal}
        onClose={() => setShowResetModal(false)}
        title="Clear All Data"
      >
        <Text style={[styles.modalText, { color: colors.text }]}>
          This will permanently delete all your scan history and reset all settings to default. This action cannot be undone.
        </Text>
        <View style={styles.modalActions}>
          <Button
            title="Cancel"
            onPress={() => setShowResetModal(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title="Clear All"
            onPress={handleClearData}
            variant="danger"
            style={styles.modalButton}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: LAYOUT.screenPadding,
  },
  sectionCard: {
    marginHorizontal: LAYOUT.screenPadding,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  appName: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight,
    marginBottom: 4,
  },
  appVersion: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginBottom: 8,
  },
  appDescription: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
  },
  themeOptions: {
    marginHorizontal: -LAYOUT.cardPadding,
  },
  modalText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

export default SettingsScreen;
