import { useLocalSearchParams } from 'expo-router';
import { CreditCard, MapPin, Package } from 'lucide-react-native';
import { Alert, View } from 'react-native';
import { ProductImage } from '@/components/ProductImage';
import { StatusTimeline } from '@/components/StatusTimeline';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Divider, Header, Row, Screen, SectionHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useCancelOrder, useLiveOrder } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { dateTime, inr, pretty } from '@/lib/format';
import { useTheme } from '@/theme';

export default function OrderDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: o, isLoading, error } = useLiveOrder(id);
  const cancel = useCancelOrder();

  if (isLoading) return (<><Header title="Order" /><Screen><Skeleton style={{ height: 300 }} /></Screen></>);
  if (!o) return (<><Header title="Order" /><EmptyState icon={<Package size={40} color={t.primary} />} title="Order not found" text={errorMessage(error)} /></>);

  const cancellable = ['PLACED', 'CONFIRMED', 'PAYMENT_PENDING', 'PAYMENT_FAILED'].includes(o.status);
  const askCancel = () =>
    Alert.alert('Cancel order?', `Order ${o.orderNumber} will be cancelled.`, [
      { text: 'Keep order', style: 'cancel' },
      { text: 'Cancel order', style: 'destructive', onPress: () => cancel.mutate(o.orderId, { onSuccess: () => toast('Order cancelled'), onError: (e) => toast(errorMessage(e), 'error') }) },
    ]);

  return (
    <>
      <Header title={o.orderNumber} subtitle={`Placed ${dateTime(o.createdAt)}`} right={<Badge status={o.status} />} />
      <Screen scroll>
        <Card>
          <Text variant="h3" style={{ marginBottom: 14 }}>Order status</Text>
          <StatusTimeline status={o.status} history={o.statusHistory ?? []} />
          <Text variant="caption" subtle>Updates live as the store processes your order.</Text>
        </Card>

        <SectionHeader title={`Items (${o.totalQuantity})`} />
        <Card style={{ gap: 12 }}>
          {o.items.map((it) => (
            <View key={it.productId} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <ProductImage uri={it.imageUrl} size={56} rounded={12} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" numberOfLines={2}>{it.name}</Text>
                <Text variant="small" muted>{inr(it.unitPrice)} × {it.quantity}</Text>
              </View>
              <Text variant="bodyStrong">{inr(it.lineTotal)}</Text>
            </View>
          ))}
          <Divider style={{ marginVertical: 4 }} />
          <Row label="Subtotal" value={inr(o.subtotal)} />
          <Row label="Delivery" value={o.deliveryFee ? inr(o.deliveryFee) : 'FREE'} />
          <Row label="Total" value={inr(o.totalAmount)} strong />
        </Card>

        <SectionHeader title="Delivery & payment" />
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MapPin size={20} color={t.primary} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{o.address.fullName} · {o.address.phone}</Text>
              <Text variant="small" muted>{[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(', ')}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <CreditCard size={20} color={t.primary} />
            <Text variant="bodyStrong" style={{ flex: 1 }}>{o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Paid online (Razorpay)'}</Text>
            <Badge status={o.paymentStatus} label={pretty(o.paymentStatus)} />
          </View>
        </Card>

        {cancellable && <Button title="Cancel order" variant="outline" loading={cancel.isPending} onPress={askCancel} style={{ marginTop: 24 }} />}
      </Screen>
    </>
  );
}
