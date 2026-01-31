/**
 * ScanSafe - Button Component
 * Reusable button with various styles and states
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT, TYPOGRAPHY, ANIMATION } from '../constants';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps): React.JSX.Element {
  const { colors } = useTheme();

  const getBackgroundColor = useCallback(() => {
    if (disabled) return colors.border;

    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'outline':
      case 'ghost':
        return 'transparent';
      case 'danger':
        return colors.error;
      default:
        return colors.primary;
    }
  }, [variant, disabled, colors]);

  const getTextColor = useCallback(() => {
    if (disabled) return colors.textSecondary;

    switch (variant) {
      case 'primary':
      case 'secondary':
      case 'danger':
        return '#ffffff';
      case 'outline':
        return colors.primary;
      case 'ghost':
        return colors.text;
      default:
        return '#ffffff';
    }
  }, [variant, disabled, colors]);

  const getBorderColor = useCallback(() => {
    if (disabled) return colors.border;
    if (variant === 'outline') return colors.primary;
    return 'transparent';
  }, [variant, disabled, colors]);

  const getSizeStyles = useCallback((): { button: ViewStyle; text: TextStyle; icon: number } => {
    switch (size) {
      case 'small':
        return {
          button: { height: 36, paddingHorizontal: 12 },
          text: { fontSize: 14 },
          icon: 18,
        };
      case 'large':
        return {
          button: { height: 56, paddingHorizontal: 24 },
          text: { fontSize: 18 },
          icon: 24,
        };
      case 'medium':
      default:
        return {
          button: { height: LAYOUT.buttonHeight, paddingHorizontal: 16 },
          text: { fontSize: TYPOGRAPHY.button.fontSize },
          icon: 20,
        };
    }
  }, [size]);

  const sizeStyles = getSizeStyles();

  const renderIcon = () => {
    if (!icon) return null;
    return (
      <Icon
        name={icon}
        size={sizeStyles.icon}
        color={getTextColor()}
        style={iconPosition === 'left' ? styles.iconLeft : styles.iconRight}
      />
    );
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.button,
        sizeStyles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1.5 : 0,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {iconPosition === 'left' && renderIcon()}
          <Text
            style={[
              styles.text,
              sizeStyles.text,
              { color: getTextColor() },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {iconPosition === 'right' && renderIcon()}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: LAYOUT.borderRadius,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    fontWeight: TYPOGRAPHY.button.fontWeight,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});

export default Button;
