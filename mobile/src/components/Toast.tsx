import { CheckCircle2, XCircle } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { radius } from '@/theme';

type ToastItem = { id: number; message: string; kind: 'success' | 'error' };
let listeners: ((t: ToastItem) => void)[] = [];
let counter = 0;

/** Fire-and-forget toast usable from anywhere (stores, mutations, components). */
export function toast(message: string, kind: 'success' | 'error' = 'success') {
  const item = { id: ++counter, message, kind };
  listeners.forEach((l) => l(item));
}

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    const l = (t: ToastItem) => {
      setItems((s) => [...s.slice(-1), t]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), 2400);
    };
    listeners.push(l);
    return () => { listeners = listeners.filter((x) => x !== l); };
  }, []);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, gap: 8 }}>
      {items.map((t) => (
        <Animated.View key={t.id} entering={FadeInUp.springify().damping(16)} exiting={FadeOutUp}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#0B1220EE', borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 13 }}>
          {t.kind === 'success' ? <CheckCircle2 size={20} color="#34D399" /> : <XCircle size={20} color="#FB7185" />}
          <Text variant="small" color="#fff" style={{ flex: 1 }} numberOfLines={2}>{t.message}</Text>
        </Animated.View>
      ))}
    </View>
  );
}
