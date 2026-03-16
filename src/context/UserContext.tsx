import React, { createContext, useContext, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Theme = 'dark' | 'light';

export const lightColors = {
  bg: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#ECEEF5',
  border: 'rgba(0,0,0,0.08)',
  primary: '#FFD166',
  primaryDark: '#0D0F14',
  text: '#0D0F14',
  textSoft: 'rgba(0,0,0,0.65)',
  textMuted: 'rgba(0,0,0,0.45)',
  textFaint: 'rgba(0,0,0,0.25)',
  danger: 'rgba(255,80,80,0.07)',
  dangerBorder: 'rgba(255,80,80,0.2)',
  dangerText: 'rgba(0,0,0,0.7)',
  success: '#16A34A',
};

export const darkColors = {
  bg: '#0D0F14',
  surface: '#1A1D26',
  surfaceAlt: '#141720',
  border: 'rgba(255,255,255,0.06)',
  primary: '#FFD166',
  primaryDark: '#0D0F14',
  text: '#FFFFFF',
  textSoft: 'rgba(255,255,255,0.55)',
  textMuted: 'rgba(255,255,255,0.35)',
  textFaint: 'rgba(255,255,255,0.18)',
  danger: 'rgba(255,80,80,0.07)',
  dangerBorder: 'rgba(255,80,80,0.2)',
  dangerText: 'rgba(255,255,255,0.7)',
  success: '#4ADE80',
};

interface UserContextType {
  avatarColor: string;
  avatarEmoji: string | null;
  theme: Theme;
  themeColors: typeof darkColors;
  setTheme: (t: Theme) => void;
  loadAvatar: (userId: number) => Promise<void>;
  saveAvatar: (userId: number, color: string, emoji: string | null) => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  avatarColor: '#FFD166',
  avatarEmoji: null,
  theme: 'dark',
  themeColors: darkColors,
  setTheme: () => {},
  loadAvatar: async () => {},
  saveAvatar: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [avatarColor, setAvatarColor] = useState('#FFD166');
  const [avatarEmoji, setAvatarEmoji] = useState<string | null>(null);
  const [theme, setThemeState] = useState<Theme>('dark');

  const themeColors = theme === 'light' ? lightColors : darkColors;

  const setTheme = (t: Theme) => {
    setThemeState(t);
    AsyncStorage.setItem('@theme', t).catch(() => {});
  };

  const loadAvatar = async (userId: number) => {
    try {
      const raw = await AsyncStorage.getItem(`@avatar_${userId}`);
      if (raw) {
        const { color, emoji } = JSON.parse(raw);
        setAvatarColor(color ?? '#FFD166');
        setAvatarEmoji(emoji ?? null);
      } else {
        setAvatarColor('#FFD166');
        setAvatarEmoji(null);
      }
      // Carrega também o tema guardado
      const savedTheme = await AsyncStorage.getItem('@theme');
      if (savedTheme === 'light' || savedTheme === 'dark') setThemeState(savedTheme);
    } catch {}
  };

  const saveAvatar = async (userId: number, color: string, emoji: string | null) => {
    try {
      await AsyncStorage.setItem(`@avatar_${userId}`, JSON.stringify({ color, emoji }));
      setAvatarColor(color);
      setAvatarEmoji(emoji);
    } catch {}
  };

  return (
    <UserContext.Provider value={{ avatarColor, avatarEmoji, theme, themeColors, setTheme, loadAvatar, saveAvatar }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUserContext = () => useContext(UserContext);
