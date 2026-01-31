/**
 * ScanSafe - Scan Context
 * Provides scan history state and management functionality
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import { ScanRecord, HistoryFilter, HistorySortOption } from '../types';
import {
  loadScanHistory,
  saveScanHistory,
  addScanToHistory,
  deleteScanFromHistory,
  toggleScanFavorite,
  clearScanHistory,
} from '../utils/storage';
import { searchScans } from '../utils/helpers';
import {
  detectScanCategory,
  parseScanContent,
  normalizeCodeFormat,
  generateScanId,
} from '../utils/scanParser';

interface ScanContextType {
  scans: ScanRecord[];
  filteredScans: ScanRecord[];
  isLoading: boolean;
  searchQuery: string;
  filter: HistoryFilter;
  sortOption: HistorySortOption;
  addScan: (content: string, format?: string) => Promise<ScanRecord>;
  deleteScan: (scanId: string) => Promise<void>;
  toggleFavorite: (scanId: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setFilter: (filter: HistoryFilter) => void;
  setSortOption: (option: HistorySortOption) => void;
  refreshScans: () => Promise<void>;
  getScanById: (scanId: string) => ScanRecord | undefined;
}

const ScanContext = createContext<ScanContextType | undefined>(undefined);

interface ScanProviderProps {
  children: ReactNode;
}

export function ScanProvider({ children }: ScanProviderProps): React.JSX.Element {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [sortOption, setSortOption] = useState<HistorySortOption>('newest');

  // Load scan history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await loadScanHistory();
        setScans(history);
      } catch (error) {
        console.error('Error loading scan history:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadHistory();
  }, []);

  // Filtered and sorted scans
  const filteredScans = useMemo(() => {
    let result = [...scans];

    // Apply filter
    if (filter === 'favorites') {
      result = result.filter(scan => scan.isFavorite);
    } else if (filter !== 'all') {
      result = result.filter(scan => scan.category === filter);
    }

    // Apply search
    if (searchQuery.trim()) {
      result = searchScans(result, searchQuery);
    }

    // Apply sort
    switch (sortOption) {
      case 'oldest':
        result.sort((a, b) => a.timestamp - b.timestamp);
        break;
      case 'alphabetical':
        result.sort((a, b) => a.content.localeCompare(b.content));
        break;
      case 'newest':
      default:
        result.sort((a, b) => b.timestamp - a.timestamp);
        break;
    }

    return result;
  }, [scans, filter, searchQuery, sortOption]);

  // Add a new scan
  const addScan = useCallback(async (content: string, format?: string): Promise<ScanRecord> => {
    const category = detectScanCategory(content);
    const metadata = parseScanContent(content, category);

    const newScan: ScanRecord = {
      id: generateScanId(),
      content,
      category,
      format: normalizeCodeFormat(format || 'qr'),
      timestamp: Date.now(),
      isFavorite: false,
      metadata,
    };

    try {
      const updatedScans = await addScanToHistory(newScan);
      setScans(updatedScans);
    } catch (error) {
      console.error('Error adding scan:', error);
    }

    return newScan;
  }, []);

  // Delete a scan
  const deleteScan = useCallback(async (scanId: string): Promise<void> => {
    try {
      const updatedScans = await deleteScanFromHistory(scanId);
      setScans(updatedScans);
    } catch (error) {
      console.error('Error deleting scan:', error);
    }
  }, []);

  // Toggle favorite
  const toggleFavorite = useCallback(async (scanId: string): Promise<void> => {
    try {
      const updatedScans = await toggleScanFavorite(scanId);
      setScans(updatedScans);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }, []);

  // Clear all history
  const clearHistory = useCallback(async (): Promise<void> => {
    try {
      await clearScanHistory();
      setScans([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }, []);

  // Refresh scans from storage
  const refreshScans = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const history = await loadScanHistory();
      setScans(history);
    } catch (error) {
      console.error('Error refreshing scans:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get scan by ID
  const getScanById = useCallback((scanId: string): ScanRecord | undefined => {
    return scans.find(scan => scan.id === scanId);
  }, [scans]);

  const value: ScanContextType = {
    scans,
    filteredScans,
    isLoading,
    searchQuery,
    filter,
    sortOption,
    addScan,
    deleteScan,
    toggleFavorite,
    clearHistory,
    setSearchQuery,
    setFilter,
    setSortOption,
    refreshScans,
    getScanById,
  };

  return (
    <ScanContext.Provider value={value}>
      {children}
    </ScanContext.Provider>
  );
}

export function useScan(): ScanContextType {
  const context = useContext(ScanContext);
  if (context === undefined) {
    throw new Error('useScan must be used within a ScanProvider');
  }
  return context;
}

export default ScanContext;
