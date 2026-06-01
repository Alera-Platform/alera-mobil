import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { themes, type ThemeColors, type ThemeMode } from '../theme';

/**
 * ThemeProvider — Mobil tema yönetimi.
 *
 * Web'deki ThemeContext'in mobil karşılığı:
 *   - light / dark mod
 *   - İlk açılışta sistem tercihini (Appearance) algılar
 *   - Kullanıcı seçimi expo-secure-store'da kalır (yeni bağımlılık yok)
 *
 * useTheme() aktif temaya göre `colors` döndürür; ekranlar StyleSheet
 * yerine bu renkleri runtime'da kullanır (tema değişimi anında yansır).
 */

const STORAGE_KEY = 'alera-theme';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (m: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // İlk değer: sistem tercihi (storage okuması async, sonra güncellenir)
  const [mode, setModeState] = useState<ThemeMode>(
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light',
  );

  // Kayıtlı tercihi yükle
  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark') {
          setModeState(stored);
        }
      })
      .catch(() => {
        // Storage hatası — sistem tercihinde kal
      });
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    SecureStore.setItemAsync(STORAGE_KEY, m).catch(() => {
      // Sessizce geç — tema yine de uygulanır
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setModeState((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{ mode, colors: themes[mode], setMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
