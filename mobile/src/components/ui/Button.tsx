import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, shadow, useTheme } from '@/theme';
import { ScalePressable } from './Pressable';
import { Text } from './Text';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'md' | 'lg' | 'sm';
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  style?: StyleProp<ViewStyle>;
  full?: boolean;
};

export function Button({ title, onPress, variant = 'primary', size = 'lg', loading, disabled, icon, iconRight, style, full }: Props) {
  const t = useTheme();
  const height = size === 'lg' ? 54 : size === 'md' ? 46 : 36;
  const off = disabled || loading;
  const textColor =
    variant === 'primary' || variant === 'danger' ? '#fff' : variant === 'secondary' ? t.primary : t.text;

  const content = (
    <View style={[styles.row, { height, paddingHorizontal: size === 'sm' ? 14 : 20 }]}>
      {loading ? <ActivityIndicator color={textColor} /> : icon}
      <Text variant={size === 'sm' ? 'small' : 'bodyStrong'} color={textColor} style={{ fontWeight: '700' }}>
        {title}
      </Text>
      {!loading && iconRight}
    </View>
  );

  return (
    <ScalePressable
      haptic
      disabled={off}
      onPress={onPress}
      style={[
        { borderRadius: radius.md, opacity: off ? 0.55 : 1, overflow: 'hidden', alignSelf: full ? 'stretch' : 'auto' },
        variant === 'primary' && shadow(t.isDark, 2),
        variant === 'secondary' && { backgroundColor: t.primarySoft },
        variant === 'outline' && { borderWidth: 1.5, borderColor: t.border, backgroundColor: t.surface },
        variant === 'danger' && { backgroundColor: t.danger },
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </ScalePressable>
  );
}

export function IconButton({ icon, onPress, badge, style }: { icon: ReactNode; onPress?: () => void; badge?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <ScalePressable haptic onPress={onPress} style={[styles.iconBtn, { backgroundColor: t.surface, borderColor: t.border }, style]}>
      {icon}
      {!!badge && (
        <View style={[styles.badge, { backgroundColor: t.danger, borderColor: t.surface }]}>
          <Text variant="caption" color="#fff" style={{ fontSize: 10 }}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      )}
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  badge: {
    position: 'absolute', top: -5, right: -5, minWidth: 19, height: 19, borderRadius: 10, paddingHorizontal: 4,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
});
