import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, shadow, useTheme } from '@/theme';
import { ScalePressable } from './Pressable';

export function Card({ children, style, onPress, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; padded?: boolean }) {
  const t = useTheme();
  const base: StyleProp<ViewStyle> = [
    { backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: t.isDark ? 1 : 0, borderColor: t.border },
    padded && { padding: 16 },
    shadow(t.isDark, 1),
    style,
  ];
  return onPress ? (
    <ScalePressable onPress={onPress} style={base} scaleTo={0.98}>
      {children}
    </ScalePressable>
  ) : (
    <View style={base}>{children}</View>
  );
}
