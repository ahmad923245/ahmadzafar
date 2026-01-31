/**
 * ScanSafe - IconButton Component
 * Circular icon button for toolbar actions
 */

import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT } from '../constants';

type IconButtonVariant = 'default' | 'primary' | 'secondary' | 'ghost' | 'danger';
type IconButtonSize = 'small' | 'medium' | 'large';

interface IconButtonProps {
  icon: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  style?: ViewStyle;
  iconColor?: string;
  backgroundColor?: string;
}

export function IconButton({
  icon,
  onPress,
  variant = 'default',
  size = 'medium',
  disabled = false,
  style,
  iconColor,
  backgroundColor,
}: IconButtonProps): React.JSX.Element {
  const { colors } = useTheme();

  const getSizeStyles = (): { container: number; icon: number } => {
    switch (size) {
      case 'small':
        return { container: 32, icon: 18 };
      case 'large':
        return { container: 56, icon: 28 };
      case 'medium':
      default:
        return { container: 44, icon: 24 };
    }
  };

  const getBackgroundColor = (): string => {
    if (backgroundColor) return backgroundColor;
    if (disabled) return colors.border;

    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'danger':
        return colors.error;
      case 'ghost':
        return 'transparent';
      case 'default':
      default:
        return colors.surface;
    }
  };

  const getIconColor = (): string => {
    if (iconColor) return iconColor;
    if (disabled) return colors.textSecondary;

    switch (variant) {
      case 'primary':
      case 'secondary':
      case 'danger':
        return '#ffffff';
      case 'ghost':
      case 'default':
      default:
        return colors.icon;
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[
        styles.button,
        {
          width: sizeStyles.container,
          height: sizeStyles.container,
          borderRadius: sizeStyles.container / 2,
          backgroundColor: getBackgroundColor(),
        },
        style,
      ]}
    >
      <Icon name={icon} size={sizeStyles.icon} color={getIconColor()} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default IconButton;
