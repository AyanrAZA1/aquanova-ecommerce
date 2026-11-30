import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, StatusBar, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { IconButton } from './Button';
import { Text } from './Text';

export function Screen({ children, scroll, style, padded = true, footer }: {
  children: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle>; padded?: boolean; footer?: ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar barStyle={t.isDark ? 'light-content' : 'dark-content'} />
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ paddingBottom: 32 + (footer ? 0 : insets.bottom) }, padded && { paddingHorizontal: 20 }, style]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padded && { paddingHorizontal: 20 }, style]}>{children}</View>
      )}
      {footer && (
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, backgroundColor: t.surface, borderTopWidth: 1, borderTopColor: t.border }}>
          {footer}
        </View>
      )}
    </View>
  );
}

export function Header({ title, subtitle, right, back = true }: { title: string; subtitle?: string; right?: ReactNode; back?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, paddingBottom: 12, paddingHorizontal: 20, backgroundColor: t.bg, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {back && <IconButton icon={<ChevronLeft size={22} color={t.text} />} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      <View style={{ flex: 1 }}>
        <Text variant="h2" numberOfLines={1}>{title}</Text>
        {subtitle && <Text variant="small" muted numberOfLines={1}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, marginBottom: 14 }}>
      <Text variant="h2">{title}</Text>
      {action && <Text variant="small" color={t.primary} style={{ fontWeight: '700' }} onPress={onAction}>{action}</Text>}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ height: 1, backgroundColor: t.border, marginVertical: 12 }, style]} />;
}

export function Row({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text variant={strong ? 'h3' : 'body'} muted={!strong}>{label}</Text>
      <Text variant={strong ? 'h3' : 'bodyStrong'} color={color}>{value}</Text>
    </View>
  );
}
