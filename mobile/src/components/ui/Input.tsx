import { forwardRef, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { radius, useTheme } from '@/theme';
import { Text } from './Text';

type Props = TextInputProps & { label?: string; error?: string; icon?: ReactNode; right?: ReactNode };

export const Input = forwardRef<ComponentRef<typeof TextInput>, Props>(function Input({ label, error, icon, right, style, ...props }, ref) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && <Text variant="small" muted>{label}</Text>}
      <View
        style={[
          styles.box,
          {
            backgroundColor: t.surface,
            borderColor: error ? t.danger : focused ? t.primary : t.border,
            minHeight: props.multiline ? 96 : 52,
          },
        ]}
      >
        {icon}
        <TextInput
          ref={ref}
          placeholderTextColor={t.textSubtle}
          {...props}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={[{ flex: 1, color: t.text, fontSize: 15, paddingVertical: 12, textAlignVertical: props.multiline ? 'top' : 'center' }, style]}
        />
        {right}
      </View>
      {error && <Text variant="small" color={t.danger}>{error}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 14 },
});
