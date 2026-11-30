import { router } from 'expo-router';
import { ChevronRight, Package, Wrench } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductImage } from '@/components/ProductImage';
import { Badge } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Segmented } from '@/components/ui/Segmented';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useMyBookings, useMyOrders } from '@/hooks/queries';
import { inr, pretty, shortDate } from '@/lib/format';
import { useTheme } from '@/theme';

export default function Orders() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'orders' | 'service'>('orders');
  const orders = useMyOrders();
  const bookings = useMyBookings();

  const loading = tab === 'orders' ? orders.isLoading : bookings.isLoading;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 20, gap: 14, paddingBottom: 12 }}>
        <Text variant="h1">My activity</Text>
        <Segmented value={tab} onChange={setTab} options={[{ value: 'orders', label: 'Orders' }, { value: 'service', label: 'Service requests' }]} />
      </View>
      {loading ? (
        <View style={{ padding: 20, gap: 12 }}>{[0, 1, 2].map((i) => <Skeleton key={i} style={{ height: 110 }} />)}</View>
      ) : tab === 'orders' ? (
        <FlatList
          data={orders.data}
          keyExtractor={(o) => o.orderId}
          contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={orders.isRefetching} onRefresh={() => { orders.refetch(); }} colors={[t.primary]} />}
          ListEmptyComponent={<EmptyState icon={<Package size={40} color={t.primary} />} title="No orders yet" text="Your orders will appear here." action="Shop now" onAction={() => router.push('/shop')} />}
          renderItem={({ item: o, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40)}>
              <Card onPress={() => router.push(`/order/${o.orderId}`)} style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text variant="bodyStrong">{o.orderNumber}</Text>
                    <Text variant="caption" muted>{shortDate(o.createdAt)} · {o.totalQuantity} units</Text>
                  </View>
                  <Badge status={o.status} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {o.items.slice(0, 4).map((it) => <ProductImage key={it.productId} uri={it.imageUrl} size={48} rounded={12} />)}
                  {o.items.length > 4 && <Text variant="small" muted>+{o.items.length - 4}</Text>}
                  <View style={{ flex: 1 }} />
                  <Text variant="h3">{inr(o.totalAmount)}</Text>
                  <ChevronRight size={18} color={t.textSubtle} />
                </View>
                {o.orderType === 'WHOLESALE' && <Badge label="Wholesale order" tone="violet" />}
              </Card>
            </Animated.View>
          )}
        />
      ) : (
        <FlatList
          data={bookings.data}
          keyExtractor={(b) => b.bookingId}
          contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={bookings.isRefetching} onRefresh={() => { bookings.refetch(); }} colors={[t.primary]} />}
          ListEmptyComponent={<EmptyState icon={<Wrench size={40} color={t.primary} />} title="No service requests" text="Book installation, repair or filter change." action="Book a service" onAction={() => router.push('/service/book')} />}
          renderItem={({ item: b, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40)}>
              <Card onPress={() => router.push('/service')} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' }}>
                  <Wrench size={22} color="#B45309" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{pretty(b.serviceType)}</Text>
                  <Text variant="caption" muted numberOfLines={1}>{b.productName} · {b.preferredDate}</Text>
                </View>
                <Badge status={b.status} />
              </Card>
            </Animated.View>
          )}
        />
      )}
    </View>
  );
}
