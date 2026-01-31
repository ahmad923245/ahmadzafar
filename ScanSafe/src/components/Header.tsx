/**
 * ScanSafe - Header Component
 * Screen header with title and optional actions
 */

import React, { ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT, TYPOGRAPHY } from '../constants';
import IconButton from './IconButton';

interface HeaderProps {
  title: string;
  subtitle?: string;
  leftIcon?: string;
  onLeftPress?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
  rightComponent?: ReactNode;
  style?: ViewStyle;
  transparent?: boolean;
}

export function Header({
  title,
  subtitle,
  leftIcon,
  onLeftPress,
  rightIcon,
  onRightPress,
  rightComponent,
  style,
  transparent = false,
}: HeaderProps): React.JSX.Element {
  const { colors, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={transparent ? 'transparent' : colors.background}
        translucent={transparent}
      />
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            backgroundColor: transparent ? 'transparent' : colors.background,
          },
          !transparent && {
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          style,
        ]}
      >
        <View style={styles.content}>
          {/* Left Action */}
          <View style={styles.leftContainer}>
            {leftIcon && onLeftPress && (
              <IconButton
                icon={leftIcon}
                onPress={onLeftPress}
                variant="ghost"
                size="medium"
              />
            )}
          </View>

          {/* Title */}
          <View style={styles.titleContainer}>
            <Text
              style={[styles.title, { color: colors.text }]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[styles.subtitle, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )}
          </View>

          {/* Right Action */}
          <View style={styles.rightContainer}>
            {rightComponent}
            {rightIcon && onRightPress && (
              <IconButton
                icon={rightIcon}
                onPress={onRightPress}
                variant="ghost"
                size="medium"
              />
            )}
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  leftContainer: {
    width: 44,
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginTop: 2,
  },
  rightContainer: {
    width: 44,
    alignItems: 'flex-end',
  },
});

export default Header;
