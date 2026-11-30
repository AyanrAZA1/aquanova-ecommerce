import { useColorScheme } from 'react-native';
import { useAuthStore } from '@/store/auth';
import { useSettingsStore } from '@/store/settings';

const palette = {
  cyan: '#06B6D4',
  blue: '#2563EB',
  violet: '#7C3AED',
  fuchsia: '#C026D3',
  emerald: '#10B981',
  amber: '#F59E0B',
  rose: '#F43F5E',
};

const light = {
  scheme: 'light' as 'light' | 'dark',
  bg: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3F9',
  border: '#E3E9F2',
  text: '#0B1220',
  textMuted: '#5B6B82',
  textSubtle: '#94A3B8',
  overlay: 'rgba(11,18,32,0.45)',
  success: palette.emerald,
  warning: palette.amber,
  danger: palette.rose,
};

const dark: typeof light = {
  scheme: 'dark',
  bg: '#070C17',
  surface: '#0F1726',
  surfaceAlt: '#16213A',
  border: '#1F2B44',
  text: '#F1F5F9',
  textMuted: '#A3B1C6',
  textSubtle: '#64748B',
  overlay: 'rgba(0,0,0,0.6)',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#FB7185',
};

export type Theme = typeof light & {
  isDark: boolean;
  isDealer: boolean;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  gradient: [string, string];
  onPrimary: string;
};

/** Retail = aqua blue. Dealer (wholesale) mode = violet accent, so the two experiences feel distinct. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const mode = useSettingsStore((s) => s.themeMode);
  const role = useAuthStore((s) => s.profile?.role);
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const isDealer = role === 'DEALER';
  const base = isDark ? dark : light;
  const primary = isDealer ? palette.violet : isDark ? '#22D3EE' : '#0891B2';
  return {
    ...base,
    isDark,
    isDealer,
    primary,
    primaryDark: isDealer ? '#5B21B6' : palette.blue,
    primarySoft: isDealer ? (isDark ? '#2A1B4A' : '#F3EEFF') : isDark ? '#0B2A36' : '#E6F8FC',
    gradient: isDealer ? [palette.violet, palette.fuchsia] : [palette.cyan, palette.blue],
    onPrimary: '#FFFFFF',
  };
}

export const space = (n: number) => n * 4;
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

export const type = {
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.8 },
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 19, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const },
  small: { fontSize: 13, fontWeight: '500' as const },
  caption: { fontSize: 11.5, fontWeight: '600' as const, letterSpacing: 0.3 },
};

export const shadow = (isDark: boolean, level: 1 | 2 | 3 = 1) =>
  isDark
    ? { elevation: 0 }
    : {
        shadowColor: '#0B1220',
        shadowOpacity: [0, 0.06, 0.1, 0.16][level],
        shadowRadius: [0, 10, 18, 28][level],
        shadowOffset: { width: 0, height: [0, 4, 8, 14][level] },
        elevation: [0, 2, 5, 10][level],
      };

export { palette };
