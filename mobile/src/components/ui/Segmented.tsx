import { View } from 'react-native';
import { radius, useTheme } from '@/theme';
import { ScalePressable } from './Pressable';
import { Text } from './Text';

export function Segmented<T extends string>({ value, options, onChange }: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.surfaceAlt, borderRadius: radius.md, padding: 4 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <ScalePressable
            key={o.value}
            haptic
            onPress={() => onChange(o.value)}
            style={{ flex: 1, height: 42, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? t.surface : 'transparent' }}
          >
            <Text variant="small" color={active ? t.primary : t.textMuted} style={{ fontWeight: '700' }}>{o.label}</Text>
          </ScalePressable>
        );
      })}
    </View>
  );
}
