import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { View } from 'react-native';
import { radius, useTheme } from '@/theme';
import { ScalePressable } from './Pressable';
import { Text } from './Text';

export function QuantityStepper({ value, onChange, min = 1, max = 999, step = 1, compact }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; compact?: boolean;
}) {
  const t = useTheme();
  const size = compact ? 32 : 40;
  const atMin = value - step < min;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.surfaceAlt, borderRadius: radius.md, padding: 3 }}>
      <ScalePressable haptic onPress={() => onChange(atMin ? 0 : value - step)}
        style={{ width: size, height: size, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface }}>
        {atMin ? <Trash2 size={compact ? 14 : 16} color={t.danger} /> : <Minus size={compact ? 14 : 16} color={t.text} />}
      </ScalePressable>
      <Text variant="bodyStrong" style={{ minWidth: compact ? 34 : 44, textAlign: 'center' }}>{value}</Text>
      <ScalePressable haptic disabled={value + step > max} onPress={() => onChange(Math.min(max, value + step))}
        style={{ width: size, height: size, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: t.primary, opacity: value + step > max ? 0.4 : 1 }}>
        <Plus size={compact ? 14 : 16} color="#fff" />
      </ScalePressable>
    </View>
  );
}
