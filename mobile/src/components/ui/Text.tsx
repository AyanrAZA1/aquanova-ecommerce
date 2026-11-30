import { Text as RNText, type TextProps } from 'react-native';
import { type, useTheme } from '@/theme';

type Variant = keyof typeof type;

export function Text({
  variant = 'body',
  color,
  muted,
  subtle,
  center,
  style,
  ...props
}: TextProps & { variant?: Variant; color?: string; muted?: boolean; subtle?: boolean; center?: boolean }) {
  const t = useTheme();
  return (
    <RNText
      {...props}
      style={[
        type[variant],
        { color: color ?? (muted ? t.textMuted : subtle ? t.textSubtle : t.text) },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}
