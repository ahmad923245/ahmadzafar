/**
 * ScanSafe - Scan Detail Screen
 * Display scan details with smart actions based on content type
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Clipboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useTheme } from '../context/ThemeContext';
import { useScan } from '../context/ScanContext';
import { Header, Button, Card, IconButton } from '../components';
import { RootStackParamList, ActionButton, ScanRecord } from '../types';
import {
  LAYOUT,
  TYPOGRAPHY,
  CATEGORY_ICONS,
  CATEGORY_COLORS,
  CATEGORY_NAMES,
} from '../constants';
import {
  formatFullDateTime,
  openURL,
  makePhoneCall,
  sendEmail,
  sendSMS,
  openWhatsApp,
  openMaps,
  shareContent,
  triggerVibration,
} from '../utils/helpers';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'ScanDetail'>;

export function ScanDetailScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { toggleFavorite, deleteScan, getScanById } = useScan();
  const insets = useSafeAreaInsets();

  // Get latest scan data (in case favorite was toggled)
  const scan = getScanById(route.params.scan.id) || route.params.scan;
  const { content, category, format, timestamp, isFavorite, metadata } = scan;

  const categoryIcon = CATEGORY_ICONS[category] || 'qrcode';
  const categoryColor = CATEGORY_COLORS[category] || colors.primary;
  const categoryName = CATEGORY_NAMES[category] || 'Unknown';

  // Copy to clipboard
  const handleCopy = useCallback((text: string, label: string = 'Content') => {
    Clipboard.setString(text);
    triggerVibration('notification');
    Alert.alert('Copied', `${label} copied to clipboard`);
  }, []);

  // Share content
  const handleShare = useCallback(() => {
    shareContent(categoryName, content, metadata?.url);
  }, [categoryName, content, metadata]);

  // Toggle favorite
  const handleToggleFavorite = useCallback(() => {
    toggleFavorite(scan.id);
    triggerVibration('notification');
  }, [toggleFavorite, scan.id]);

  // Delete scan
  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Scan',
      'Are you sure you want to delete this scan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteScan(scan.id);
            navigation.goBack();
          },
        },
      ]
    );
  }, [deleteScan, scan.id, navigation]);

  // Get action buttons based on category
  const actionButtons = useMemo((): ActionButton[] => {
    const actions: ActionButton[] = [];

    switch (category) {
      case 'URL':
        actions.push(
          {
            id: 'open',
            icon: 'open-in-new',
            label: 'Open in Browser',
            color: colors.primary,
            onPress: () => openURL(metadata?.url || content),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy URL',
            onPress: () => handleCopy(metadata?.url || content, 'URL'),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;

      case 'PHONE':
        actions.push(
          {
            id: 'call',
            icon: 'phone',
            label: 'Call',
            color: colors.success,
            onPress: () => makePhoneCall(metadata?.phoneNumber || content),
          },
          {
            id: 'sms',
            icon: 'message-text',
            label: 'Send SMS',
            onPress: () => sendSMS(metadata?.phoneNumber || content),
          },
          {
            id: 'whatsapp',
            icon: 'whatsapp',
            label: 'WhatsApp',
            color: '#25D366',
            onPress: () => openWhatsApp(metadata?.phoneNumber || content),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Number',
            onPress: () => handleCopy(metadata?.phoneNumber || content, 'Phone number'),
          }
        );
        break;

      case 'EMAIL':
        actions.push(
          {
            id: 'email',
            icon: 'email-send',
            label: 'Send Email',
            color: colors.primary,
            onPress: () => sendEmail(
              metadata?.email || content,
              metadata?.subject,
              metadata?.body
            ),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Email',
            onPress: () => handleCopy(metadata?.email || content, 'Email'),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;

      case 'WIFI':
        actions.push(
          {
            id: 'copy-ssid',
            icon: 'wifi',
            label: 'Copy Network Name',
            onPress: () => handleCopy(metadata?.ssid || '', 'Network name'),
          },
          {
            id: 'copy-password',
            icon: 'key-variant',
            label: 'Copy Password',
            color: colors.secondary,
            onPress: () => handleCopy(metadata?.password || '', 'Password'),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;

      case 'CONTACT':
        actions.push(
          {
            id: 'save',
            icon: 'account-plus',
            label: 'Save Contact',
            color: colors.primary,
            onPress: () => Alert.alert('Save Contact', 'Contact saving requires additional setup.'),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Details',
            onPress: () => handleCopy(content, 'Contact details'),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;

      case 'GEO':
        actions.push(
          {
            id: 'maps',
            icon: 'map-marker',
            label: 'Open in Maps',
            color: colors.error,
            onPress: () => openMaps(
              metadata?.latitude || 0,
              metadata?.longitude || 0
            ),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Coordinates',
            onPress: () => handleCopy(
              `${metadata?.latitude}, ${metadata?.longitude}`,
              'Coordinates'
            ),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;

      case 'SMS':
        actions.push(
          {
            id: 'sms',
            icon: 'message-text',
            label: 'Send SMS',
            color: colors.primary,
            onPress: () => sendSMS(
              metadata?.smsNumber || '',
              metadata?.smsBody
            ),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Message',
            onPress: () => handleCopy(metadata?.smsBody || content, 'Message'),
          }
        );
        break;

      case 'PRODUCT':
        actions.push(
          {
            id: 'search',
            icon: 'magnify',
            label: 'Search Online',
            color: colors.primary,
            onPress: () => openURL(`https://www.google.com/search?q=${metadata?.productCode}`),
          },
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Barcode',
            onPress: () => handleCopy(metadata?.productCode || content, 'Barcode'),
          }
        );
        break;

      case 'TEXT':
      default:
        actions.push(
          {
            id: 'copy',
            icon: 'content-copy',
            label: 'Copy Text',
            color: colors.primary,
            onPress: () => handleCopy(content, 'Text'),
          },
          {
            id: 'share',
            icon: 'share-variant',
            label: 'Share',
            onPress: handleShare,
          }
        );
        break;
    }

    return actions;
  }, [category, content, metadata, colors, handleCopy, handleShare]);

  // Render metadata info
  const renderMetadata = () => {
    if (!metadata) return null;

    const metadataItems: { label: string; value: string }[] = [];

    if (metadata.url) metadataItems.push({ label: 'URL', value: metadata.url });
    if (metadata.domain) metadataItems.push({ label: 'Domain', value: metadata.domain });
    if (metadata.phoneNumber) metadataItems.push({ label: 'Phone', value: metadata.phoneNumber });
    if (metadata.email) metadataItems.push({ label: 'Email', value: metadata.email });
    if (metadata.ssid) metadataItems.push({ label: 'Network', value: metadata.ssid });
    if (metadata.password) metadataItems.push({ label: 'Password', value: metadata.password });
    if (metadata.encryption) metadataItems.push({ label: 'Security', value: metadata.encryption });
    if (metadata.name) metadataItems.push({ label: 'Name', value: metadata.name });
    if (metadata.organization) metadataItems.push({ label: 'Organization', value: metadata.organization });
    if (metadata.productCode) metadataItems.push({ label: 'Code', value: metadata.productCode });
    if (metadata.productType) metadataItems.push({ label: 'Type', value: metadata.productType });
    if (metadata.latitude && metadata.longitude) {
      metadataItems.push({
        label: 'Coordinates',
        value: `${metadata.latitude.toFixed(6)}, ${metadata.longitude.toFixed(6)}`,
      });
    }

    if (metadataItems.length === 0) return null;

    return (
      <Card style={styles.metadataCard}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          DETAILS
        </Text>
        {metadataItems.map((item, index) => (
          <View
            key={item.label}
            style={[
              styles.metadataRow,
              index < metadataItems.length - 1 && {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.metadataLabel, { color: colors.textSecondary }]}>
              {item.label}
            </Text>
            <Text
              style={[styles.metadataValue, { color: colors.text }]}
              numberOfLines={2}
              selectable
            >
              {item.value}
            </Text>
          </View>
        ))}
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Scan Details"
        leftIcon="arrow-left"
        onLeftPress={() => navigation.goBack()}
        rightComponent={
          <View style={styles.headerActions}>
            <IconButton
              icon={isFavorite ? 'star' : 'star-outline'}
              onPress={handleToggleFavorite}
              variant="ghost"
              iconColor={isFavorite ? colors.warning : colors.icon}
            />
            <IconButton
              icon="delete-outline"
              onPress={handleDelete}
              variant="ghost"
              iconColor={colors.error}
            />
          </View>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category Header */}
        <View style={styles.categoryHeader}>
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: categoryColor + '15' },
            ]}
          >
            <Icon name={categoryIcon} size={32} color={categoryColor} />
          </View>
          <Text style={[styles.categoryName, { color: categoryColor }]}>
            {categoryName}
          </Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
            {formatFullDateTime(timestamp)}
          </Text>
        </View>

        {/* Content Card */}
        <Card style={styles.contentCard}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            CONTENT
          </Text>
          <Text
            style={[styles.content, { color: colors.text }]}
            selectable
          >
            {content}
          </Text>
          <View style={styles.formatBadge}>
            <Text style={[styles.formatText, { color: colors.textSecondary }]}>
              Format: {format.toUpperCase()}
            </Text>
          </View>
        </Card>

        {/* Metadata */}
        {renderMetadata()}

        {/* Actions */}
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            ACTIONS
          </Text>
          <View style={styles.actionsGrid}>
            {actionButtons.map((action) => (
              <Button
                key={action.id}
                title={action.label}
                icon={action.icon}
                onPress={action.onPress}
                variant={action.color === colors.primary ? 'primary' : 'outline'}
                style={[
                  styles.actionButton,
                  action.color && action.color !== colors.primary && {
                    borderColor: action.color,
                  },
                ]}
                textStyle={
                  action.color && action.color !== colors.primary
                    ? { color: action.color }
                    : undefined
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContent: {
    padding: LAYOUT.screenPadding,
    paddingBottom: 100,
  },
  categoryHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  categoryIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: TYPOGRAPHY.caption.fontSize,
  },
  contentCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  content: {
    fontSize: TYPOGRAPHY.body.fontSize,
    lineHeight: TYPOGRAPHY.body.lineHeight,
    marginBottom: 12,
  },
  formatBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  formatText: {
    fontSize: 11,
    fontWeight: '500',
  },
  metadataCard: {
    marginBottom: 16,
  },
  metadataRow: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  metadataLabel: {
    width: 100,
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: '500',
  },
  metadataValue: {
    flex: 1,
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
  },
  actionsSection: {
    marginTop: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    minWidth: '48%',
    flexGrow: 1,
  },
});

export default ScanDetailScreen;
