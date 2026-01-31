/**
 * ScanSafe - Theme Context
 * Provides theme state and toggle functionality throughout the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeMode, ThemeColors } from '../types';
import { LIGHT_THEME, DARK_THEME } from '../constants';
import { saveThemeMode, loadThemeMode } from '../utils/storage';

interface ThemeContextType {
  themeMode: ThemeMode;
  isDarkMode: boolean;
  colors: ThemeColors;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps): React.JSX.Element {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme mode on mount
  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        const savedMode = await loadThemeMode();
        setThemeModeState(savedMode);
      } catch (error) {
        console.error('Error loading theme:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSavedTheme();
  }, []);

  // Calculate if dark mode should be active
  const isDarkMode = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  // Get current theme colors
  const colors = isDarkMode ? DARK_THEME : LIGHT_THEME;

  // Set theme mode and persist
  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await saveThemeMode(mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
    }
  }, []);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    const newMode = isDarkMode ? 'light' : 'dark';
    setThemeMode(newMode);
  }, [isDarkMode, setThemeMode]);

  const value: ThemeContextType = {
    themeMode,
    isDarkMode,
    colors,
    setThemeMode,
    toggleTheme,
  };

  // Don't render until theme is loaded to prevent flash
  if (isLoading) {
    return <></>;
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeContext;
