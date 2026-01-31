/**
 * ScanSafe - Card Component
 * Reusable card container with consistent styling
 */

import React, { ReactNode } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT } from '../constants';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: number;
  elevation?: boolean;
}

export function Card({
  children,
  onPress,
  style,
  padding = LAYOUT.cardPadding,
  elevation = true,
}: CardProps): React.JSX.Element {
  const { colors, isDarkMode } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: LAYOUT.borderRadius,
    padding,
    ...(elevation && !isDarkMode && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    }),
    ...(elevation && isDarkMode && {
      borderWidth: 1,
      borderColor: colors.border,
    }),
  };

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={[cardStyle, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[cardStyle, style]}>
      {children}
    </View>
  );
}

export default Card;
