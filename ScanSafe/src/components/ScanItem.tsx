/**
 * ScanSafe - ScanItem Component
 * Individual scan record item for history list
 */

import React, { useCallback, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../context/ThemeContext';
import { ScanRecord } from '../types';
import { LAYOUT, TYPOGRAPHY, CATEGORY_ICONS, CATEGORY_COLORS, CATEGORY_NAMES } from '../constants';
import { formatDate, truncateText } from '../utils/helpers';

interface ScanItemProps {
  scan: ScanRecord;
  onPress: (scan: ScanRecord) => void;
  onToggleFavorite: (scanId: string) => void;
  onDelete?: (scanId: string) => void;
}

function ScanItemComponent({
  scan,
  onPress,
  onToggleFavorite,
  onDelete,
}: ScanItemProps): React.JSX.Element {
  const { colors } = useTheme();

  const handlePress = useCallback(() => {
    onPress(scan);
  }, [onPress, scan]);

  const handleFavoritePress = useCallback(() => {
    onToggleFavorite(scan.id);
  }, [onToggleFavorite, scan.id]);

  const categoryIcon = CATEGORY_ICONS[scan.category] || 'qrcode';
  const categoryColor = CATEGORY_COLORS[scan.category] || colors.icon;
  const categoryName = CATEGORY_NAMES[scan.category] || 'Unknown';

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Category Icon */}
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: categoryColor + '15' },
        ]}
      >
        <Icon name={categoryIcon} size={24} color={categoryColor} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text
          style={[styles.contentText, { color: colors.text }]}
          numberOfLines={1}
        >
          {truncateText(scan.content, 40)}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.categoryText, { color: categoryColor }]}>
            {categoryName}
          </Text>
          <Text style={[styles.separator, { color: colors.textSecondary }]}>
            •
          </Text>
          <Text style={[styles.timeText, { color: colors.textSecondary }]}>
            {formatDate(scan.timestamp)}
          </Text>
        </View>
      </View>

      {/* Favorite Button */}
      <TouchableOpacity
        onPress={handleFavoritePress}
        style={styles.favoriteButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Icon
          name={scan.isFavorite ? 'star' : 'star-outline'}
          size={22}
          color={scan.isFavorite ? colors.warning : colors.icon}
        />
      </TouchableOpacity>

      {/* Arrow */}
      <Icon
        name="chevron-right"
        size={22}
        color={colors.icon}
        style={styles.arrow}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: LAYOUT.cardPadding,
    borderRadius: LAYOUT.borderRadius,
    borderWidth: 1,
    marginBottom: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  contentText: {
    fontSize: TYPOGRAPHY.body.fontSize,
    fontWeight: '500',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    fontWeight: '500',
  },
  separator: {
    marginHorizontal: 6,
    fontSize: TYPOGRAPHY.caption.fontSize,
  },
  timeText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
  },
  favoriteButton: {
    padding: 8,
  },
  arrow: {
    marginLeft: 4,
  },
});

export const ScanItem = memo(ScanItemComponent);
export default ScanItem;
