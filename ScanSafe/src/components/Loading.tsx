/**
 * ScanSafe - Loading Component
 * Loading indicator overlay
 */

import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TYPOGRAPHY } from '../constants';

interface LoadingProps {
  message?: string;
  overlay?: boolean;
  size?: 'small' | 'large';
}

export function Loading({
  message,
  overlay = false,
  size = 'large',
}: LoadingProps): React.JSX.Element {
  const { colors } = useTheme();

  const content = (
    <View style={styles.content}>
      <ActivityIndicator size={size} color={colors.primary} />
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );

  if (overlay) {
    return (
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
          ]}
        >
          {content}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  card: {
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  message: {
    marginTop: 12,
    fontSize: TYPOGRAPHY.body.fontSize,
  },
});

export default Loading;
