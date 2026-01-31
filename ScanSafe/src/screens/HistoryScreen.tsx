/**
 * ScanSafe - History Screen
 * Display and manage scan history with search and filters
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useTheme } from '../context/ThemeContext';
import { useScan } from '../context/ScanContext';
import {
  Header,
  SearchBar,
  FilterChip,
  ScanItem,
  EmptyState,
  Loading,
  Modal,
  Button,
  IconButton,
} from '../components';
import { RootStackParamList, ScanRecord, HistoryFilter } from '../types';
import { LAYOUT, FILTER_OPTIONS, CATEGORY_ICONS } from '../constants';
import { exportHistory } from '../utils/helpers';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function HistoryScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    filteredScans,
    isLoading,
    searchQuery,
    filter,
    setSearchQuery,
    setFilter,
    toggleFavorite,
    deleteScan,
    clearHistory,
    refreshScans,
    scans,
  } = useScan();

  const [refreshing, setRefreshing] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshScans();
    setRefreshing(false);
  }, [refreshScans]);

  // Handle scan press
  const handleScanPress = useCallback((scan: ScanRecord) => {
    navigation.navigate('ScanDetail', { scan });
  }, [navigation]);

  // Handle delete scan
  const handleDeleteScan = useCallback((scanId: string) => {
    Alert.alert(
      'Delete Scan',
      'Are you sure you want to delete this scan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteScan(scanId),
        },
      ]
    );
  }, [deleteScan]);

  // Handle clear all
  const handleClearAll = useCallback(async () => {
    setShowClearModal(false);
    await clearHistory();
  }, [clearHistory]);

  // Handle export
  const handleExport = useCallback(async (format: 'csv' | 'json') => {
    setShowExportModal(false);
    try {
      await exportHistory(scans, format);
    } catch (error) {
      Alert.alert('Export Failed', 'Unable to export history. Please try again.');
    }
  }, [scans]);

  // Handle filter change
  const handleFilterChange = useCallback((newFilter: HistoryFilter) => {
    setFilter(newFilter);
  }, [setFilter]);

  // Render filter chips
  const renderFilters = useMemo(() => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterContainer}
    >
      {FILTER_OPTIONS.map(option => (
        <FilterChip
          key={option.value}
          label={option.label}
          selected={filter === option.value}
          onPress={() => handleFilterChange(option.value as HistoryFilter)}
          icon={option.value !== 'all' && option.value !== 'favorites'
            ? CATEGORY_ICONS[option.value]
            : option.value === 'favorites'
              ? 'star'
              : undefined
          }
        />
      ))}
    </ScrollView>
  ), [filter, handleFilterChange]);

  // Render scan item
  const renderScanItem = useCallback(({ item }: { item: ScanRecord }) => (
    <ScanItem
      scan={item}
      onPress={handleScanPress}
      onToggleFavorite={toggleFavorite}
      onDelete={handleDeleteScan}
    />
  ), [handleScanPress, toggleFavorite, handleDeleteScan]);

  // Render empty state
  const renderEmptyState = () => {
    if (searchQuery.trim()) {
      return (
        <EmptyState
          icon="magnify-close"
          title="No Results Found"
          message={`No scans match "${searchQuery}"`}
          actionLabel="Clear Search"
          onAction={() => setSearchQuery('')}
        />
      );
    }

    if (filter !== 'all') {
      return (
        <EmptyState
          icon="filter-outline"
          title="No Matching Scans"
          message="No scans match the selected filter"
          actionLabel="Show All"
          onAction={() => setFilter('all')}
        />
      );
    }

    return (
      <EmptyState
        icon="qrcode-scan"
        title="No Scans Yet"
        message="Start scanning QR codes and barcodes. They'll appear here."
      />
    );
  };

  // Key extractor
  const keyExtractor = useCallback((item: ScanRecord) => item.id, []);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Loading message="Loading history..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Header
        title="History"
        rightComponent={
          scans.length > 0 ? (
            <View style={styles.headerActions}>
              <IconButton
                icon="export-variant"
                onPress={() => setShowExportModal(true)}
                variant="ghost"
                size="small"
              />
              <IconButton
                icon="delete-outline"
                onPress={() => setShowClearModal(true)}
                variant="ghost"
                size="small"
              />
            </View>
          ) : undefined
        }
      />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search scans..."
        />
      </View>

      {/* Filters */}
      {renderFilters}

      {/* Results Count */}
      {filteredScans.length > 0 && (
        <View style={styles.countContainer}>
          <Text style={[styles.countText, { color: colors.textSecondary }]}>
            {filteredScans.length} {filteredScans.length === 1 ? 'scan' : 'scans'}
          </Text>
        </View>
      )}

      {/* Scan List */}
      <FlatList
        data={filteredScans}
        renderItem={renderScanItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.listContent,
          filteredScans.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Clear All Modal */}
      <Modal
        visible={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Clear History"
      >
        <Text style={[styles.modalText, { color: colors.text }]}>
          Are you sure you want to delete all {scans.length} scans? This action cannot be undone.
        </Text>
        <View style={styles.modalActions}>
          <Button
            title="Cancel"
            onPress={() => setShowClearModal(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title="Clear All"
            onPress={handleClearAll}
            variant="danger"
            style={styles.modalButton}
          />
        </View>
      </Modal>

      {/* Export Modal */}
      <Modal
        visible={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Export History"
      >
        <Text style={[styles.modalText, { color: colors.text }]}>
          Choose export format for your {scans.length} scans:
        </Text>
        <View style={styles.modalActions}>
          <Button
            title="Export as CSV"
            onPress={() => handleExport('csv')}
            variant="primary"
            icon="file-delimited"
            fullWidth
            style={styles.exportButton}
          />
          <Button
            title="Export as JSON"
            onPress={() => handleExport('json')}
            variant="outline"
            icon="code-json"
            fullWidth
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    marginBottom: 12,
  },
  filterContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: 12,
  },
  countContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: 8,
  },
  countText: {
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: 100,
  },
  emptyListContent: {
    flex: 1,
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
  exportButton: {
    marginBottom: 12,
  },
});

export default HistoryScreen;
