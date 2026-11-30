import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { inr } from '@/lib/format';
import { useTheme } from '@/theme';

export default function OrderSuccess() {
  const t = useTheme();
  const qc = useQueryClient();
  const { id, number, total } = useLocalSearchParams<{ id: string; number: string; total: string }>();
  useEffect(() => { qc.invalidateQueries({ queryKey: ['orders'] }); qc.invalidateQueries({ queryKey: ['notifications'] }); }, [qc]);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 }}>
      <Animated.View entering={ZoomIn.springify().damping(10)} style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: '#10B98122', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' }}>
          <Check size={52} color="#fff" strokeWidth={3} />
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(250)} style={{ alignItems: 'center', gap: 6 }}>
        <Text variant="display" center>Order placed!</Text>
        <Text muted center>Order {number} · {inr(Number(total))}</Text>
        <Text muted center style={{ maxWidth: 300, marginTop: 6 }}>We've sent a confirmation and will notify you at every step.</Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(400)} style={{ alignSelf: 'stretch', gap: 12, marginTop: 24 }}>
        <Button title="Track order" onPress={() => router.replace(`/order/${id}`)} />
        <Button title="Continue shopping" variant="outline" onPress={() => router.replace('/')} />
      </Animated.View>
    </View>
  );
}
