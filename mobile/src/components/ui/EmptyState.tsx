import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

export function EmptyState({ icon, title, text, action, onAction }: {
  icon: ReactNode; title: string; text?: string; action?: string; onAction?: () => void;
}) {
  const t = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: 'center', padding: 32, gap: 10 }}>
      <View style={{ width: 88, height: 88, borderRadius: 30, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
        {icon}
      </View>
      <Text variant="h2" center>{title}</Text>
      {text && <Text muted center style={{ maxWidth: 280 }}>{text}</Text>}
      {action && <Button title={action} onPress={onAction} size="md" style={{ marginTop: 12 }} />}
    </Animated.View>
  );
}
