import { router } from 'expo-router';
import { AlertCircle, ShoppingBag, Tag } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductImage } from '@/components/ProductImage';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScalePressable } from '@/components/ui/Pressable';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Divider, Row } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useQuote } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { inr } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { useTheme } from '@/theme';

export default function Cart() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { items, setQuantity, clear } = useCartStore();
  const lines = useMemo(() => items.map((i) => ({ productId: i.productId, quantity: i.quantity })), [items]);
  // Prices shown here come from the server, so dealers see wholesale totals and nobody can tamper with them.
  const quote = useQuote(lines);
  const q = quote.data;
  const problem = (id: string) => q?.lines.find((l) => l.productId === id)?.problem;

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, justifyContent: 'center' }}>
        <EmptyState icon={<ShoppingBag size={40} color={t.primary} />} title="Your cart is empty"
          text={t.isDealer ? 'Add products in bulk to start a wholesale order.' : 'Browse purifiers, filters and more.'}
          action="Start shopping" onAction={() => router.push('/shop')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text variant="h1">{t.isDealer ? 'Bulk cart' : 'My cart'}</Text>
          <Text variant="small" muted>{items.length} products · {q?.totalQuantity ?? '…'} units</Text>
        </View>
        <Text variant="small" color={t.danger} style={{ fontWeight: '700' }} onPress={clear}>Clear all</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {items.map((item, i) => {
          const line = q?.lines.find((l) => l.productId === item.productId);
          const issue = problem(item.productId);
          return (
            <Animated.View key={item.productId} entering={FadeInDown.delay(i * 40)} layout={LinearTransition}>
              <Card style={{ flexDirection: 'row', gap: 14, padding: 12, borderWidth: issue ? 1.5 : t.isDark ? 1 : 0, borderColor: issue ? t.warning : t.border }}>
                <ScalePressable onPress={() => router.push(`/product/${item.productId}`)}>
                  <ProductImage uri={item.imageUrl} category={item.category} size={84} rounded={14} />
                </ScalePressable>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="bodyStrong" numberOfLines={2}>{item.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text variant="h3">{inr(line?.unitPrice ?? item.price)}</Text>
                    <Text variant="caption" subtle style={{ textDecorationLine: 'line-through' }}>{inr(item.mrp)}</Text>
                  </View>
                  {issue && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <AlertCircle size={13} color={t.warning} />
                      <Text variant="caption" color={t.warning}>{issue}</Text>
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <QuantityStepper compact value={item.quantity} min={item.minOrderQty} max={line?.stock || 999}
                      onChange={(v) => setQuantity(item.productId, v < item.minOrderQty ? 0 : v)} />
                    <Text variant="bodyStrong">{inr(line?.lineTotal ?? item.price * item.quantity)}</Text>
                  </View>
                </View>
              </Card>
            </Animated.View>
          );
        })}

        {q && q.savings > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, backgroundColor: '#10B98118' }}>
            <Tag size={18} color={t.success} />
            <Text variant="small" color={t.success} style={{ fontWeight: '700', flex: 1 }}>You're saving {inr(q.savings)} on this order</Text>
          </View>
        )}

        <Card>
          <Text variant="h3" style={{ marginBottom: 8 }}>Price details</Text>
          <Row label={`Subtotal (${q?.totalQuantity ?? 0} units)`} value={inr(q?.subtotal)} />
          <Row label="Delivery" value={q?.deliveryFee ? inr(q.deliveryFee) : 'FREE'} color={q?.deliveryFee ? undefined : t.success} />
          {!t.isDealer && q && q.deliveryFee > 0 && (
            <Text variant="caption" muted>Add {inr(999 - q.subtotal)} more for free delivery</Text>
          )}
          <Divider />
          <Row label="Total" value={inr(q?.totalAmount)} strong />
        </Card>
        {quote.error && <Text variant="small" color={t.danger}>{errorMessage(quote.error)}</Text>}
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingVertical: 14, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View>
          <Text variant="caption" muted>TOTAL</Text>
          <Text variant="h2">{inr(q?.totalAmount)}</Text>
        </View>
        <Button title="Checkout" style={{ flex: 1 }} disabled={!q?.orderable || quote.isFetching} loading={quote.isLoading} onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}
