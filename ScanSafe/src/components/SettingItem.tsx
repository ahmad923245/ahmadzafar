/**
 * ScanSafe - SettingItem Component
 * Individual setting row with toggle or action
 */

import React from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT, TYPOGRAPHY } from '../constants';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  type?: 'toggle' | 'action' | 'info';
  value?: boolean | string;
  onPress?: () => void;
  onToggle?: (value: boolean) => void;
  iconColor?: string;
  showBorder?: boolean;
}

export function SettingItem({
  icon,
  title,
  subtitle,
  type = 'action',
  value,
  onPress,
  onToggle,
  iconColor,
  showBorder = true,
}: SettingItemProps): React.JSX.Element {
  const { colors } = useTheme();

  const handlePress = () => {
    if (type === 'toggle' && onToggle) {
      onToggle(!value);
    } else if (onPress) {
      onPress();
    }
  };

  const renderRight = () => {
    switch (type) {
      case 'toggle':
        return (
          <Switch
            value={!!value}
            onValueChange={onToggle}
            trackColor={{ false: colors.border, true: colors.primary + '80' }}
            thumbColor={value ? colors.primary : colors.surface}
          />
        );
      case 'action':
        return (
          <View style={styles.actionContainer}>
            {typeof value === 'string' && (
              <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                {value}
              </Text>
            )}
            <Icon name="chevron-right" size={22} color={colors.icon} />
          </View>
        );
      case 'info':
        return (
          <Text style={[styles.valueText, { color: colors.textSecondary }]}>
            {value as string}
          </Text>
        );
      default:
        return null;
    }
  };

  const Content = (
    <View
      style={[
        styles.container,
        showBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: (iconColor || colors.primary) + '15' },
        ]}
      >
        <Icon
          name={icon}
          size={22}
          color={iconColor || colors.primary}
        />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {renderRight()}
    </View>
  );

  if (type === 'info') {
    return Content;
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      disabled={type === 'toggle'}
    >
      {Content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: LAYOUT.screenPadding,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  content: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: TYPOGRAPHY.body.fontSize,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginTop: 2,
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    marginRight: 4,
  },
});

export default SettingItem;
