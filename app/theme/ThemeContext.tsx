import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

type ThemeContextValue = {
  dark: boolean;
  setDark: (d: boolean) => void;
  toggle: () => void;
};

const KEY = 'DARK_MODE_V1';

const ThemeContext = createContext<ThemeContextValue>({ dark: false, setDark: () => {}, toggle: () => {} });

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [dark, setDarkState] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw !== null) setDarkState(raw === '1');
      } catch {}
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(KEY, dark ? '1' : '0').catch(() => {});
  }, [dark]);

  const setDark = (d: boolean) => setDarkState(d);
  const toggle = () => setDarkState((s) => !s);

  return <ThemeContext.Provider value={{ dark, setDark, toggle }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;

// Helper to derive a color palette from dark flag
export const getColors = (dark: boolean) => {
  if (dark) {
    return {
      background: '#0f172a',
      card: '#1e293b',
      subtle: '#27272A',
      primary: '#4F46E5',
      text: '#ffffff',
      muted: '#64748b',
      overlay: 'rgba(255,255,255,0.06)',
      navBg: '#1e293b',
      navActive: '#4F46E5',
      navInactive: '#64748b',
      onPrimary: '#ffffff',
      danger: '#f43f5e',
      priority: { Low: '#f59e0b', Medium: '#4F46E5', High: '#ef4444' },
    };
  }
  return {
    background: '#ffffff',
    card: '#f8fafc',
    subtle: '#e6e9ee',
    primary: '#2563eb',
    text: '#000000',
    muted: '#6b7280',
    overlay: 'rgba(0,0,0,0.04)',
    navBg: '#ffffff',
    navActive: '#2563eb',
    navInactive: '#9ca3af',
    onPrimary: '#ffffff',
    danger: '#f43f5e',
    priority: { Low: '#f59e0b', Medium: '#4F46E5', High: '#ef4444' },
  };
};
