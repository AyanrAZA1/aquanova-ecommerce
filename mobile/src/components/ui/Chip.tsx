import type { ReactNode } from 'react';
import { View } from 'react-native';
import { radius, useTheme } from '@/theme';
import { ScalePressable } from './Pressable';
import { Text } from './Text';

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: ReactNode }) {
  const t = useTheme();
  return (
    <ScalePressable
      haptic
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 38, borderRadius: radius.pill,
        backgroundColor: active ? t.primary : t.surface, borderWidth: 1, borderColor: active ? t.primary : t.border,
      }}
    >
      {icon}
      <Text variant="small" color={active ? '#fff' : t.text} style={{ fontWeight: '600' }}>{label}</Text>
    </ScalePressable>
  );
}

const tones: Record<string, [string, string]> = {
  green: ['#10B98122', '#059669'],
  amber: ['#F59E0B22', '#B45309'],
  red: ['#F43F5E22', '#E11D48'],
  blue: ['#3B82F622', '#2563EB'],
  violet: ['#7C3AED22', '#7C3AED'],
  gray: ['#64748B22', '#64748B'],
};

const STATUS_TONE: Record<string, keyof typeof tones> = {
  PLACED: 'blue', CONFIRMED: 'blue', PACKED: 'violet', SHIPPED: 'violet', OUT_FOR_DELIVERY: 'violet',
  DELIVERED: 'green', COMPLETED: 'green', APPROVED: 'green', PAID: 'green',
  CANCELLED: 'red', REJECTED: 'red', PAYMENT_FAILED: 'red', FAILED: 'red',
  PENDING: 'amber', PAYMENT_PENDING: 'amber', REQUESTED: 'amber', COD_PENDING: 'amber', REFUND_PENDING: 'amber',
  ASSIGNED: 'blue', IN_PROGRESS: 'violet', WHOLESALE: 'violet',
};

export function Badge({ label, tone, status }: { label?: string; tone?: keyof typeof tones; status?: string }) {
  const [bg, fg] = tones[tone ?? (status ? STATUS_TONE[status] ?? 'gray' : 'gray')];
  const text = label ?? (status ?? '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' }}>
      <Text variant="caption" color={fg}>{text}</Text>
    </View>
  );
}
