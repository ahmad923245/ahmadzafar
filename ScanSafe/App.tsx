/**
 * ScanSafe - Main App Component
 * Professional QR Code & Barcode Scanner for Android
 */

import React, { useEffect } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider, SettingsProvider, ScanProvider } from './src/context';
import { RootNavigator } from './src/navigation';

// Ignore specific warnings
LogBox.ignoreLogs([
  'ViewPropTypes will be removed',
  'ColorPropType will be removed',
]);

function AppContent(): React.JSX.Element {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ScanProvider>
          <RootNavigator />
        </ScanProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar translucent backgroundColor="transparent" />
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
