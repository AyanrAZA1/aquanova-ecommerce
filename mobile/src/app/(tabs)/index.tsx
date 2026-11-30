import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, ChevronRight, Search, ShieldCheck, Sparkles, Store, Truck, Wrench } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORY_META } from '@/components/CategoryIcon';
import { ProductCard } from '@/components/ProductCard';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/Screen';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useCategories, useMyOrders, useNotifications, useProductList } from '@/hooks/queries';
import { greeting, inr } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { radius, useTheme } from '@/theme';

const BANNERS = [
  { title: 'Free installation', text: 'On every RO purifier this month', colors: ['#06B6D4', '#2563EB'] as const, icon: Sparkles, cta: 'Shop RO', category: 'ro-purifiers' },
  { title: 'Annual service kit', text: '5 genuine filters, one price', colors: ['#10B981', '#0EA5E9'] as const, icon: ShieldCheck, cta: 'View filters', category: 'filters' },
  { title: 'Dispensers for office', text: 'Hot, cold & RO-on-tap', colors: ['#F59E0B', '#EF4444'] as const, icon: Truck, cta: 'Explore', category: 'water-dispensers' },
];

export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const profile = useAuthStore((s) => s.profile);
  const categories = useCategories();
  const popular = useProductList({ sortBy: 'popular', pageSize: 8 });
  const purifiers = useProductList({ category: 'ro-purifiers', sortBy: 'rating', pageSize: 8 });
  const notifications = useNotifications();
  const orders = useMyOrders();
  const unread = notifications.data?.filter((n) => !n.read).length ?? 0;
  const [banner, setBanner] = useState(0);
  const bannerRef = useRef<FlatList>(null);
  const cardW = (width - 40 - 14) / 2.15;

  const dealerStats = useMemo(() => {
    const list = (orders.data ?? []).filter((o) => o.orderType === 'WHOLESALE' && o.status !== 'CANCELLED');
    return { count: list.length, spend: list.reduce((s, o) => s + o.totalAmount, 0), units: list.reduce((s, o) => s + o.totalQuantity, 0) };
  }, [orders.data]);

  const refreshing = popular.isRefetching || categories.isRefetching;
  const refresh = () => { popular.refetch(); purifiers.refetch(); categories.refetch(); notifications.refetch(); orders.refetch(); };

  const shelf = (q: typeof popular) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 20, paddingBottom: 6 }} style={{ marginHorizontal: -20 }}>
      {q.isLoading
        ? [0, 1, 2].map((i) => <ProductCardSkeleton key={i} width={cardW} />)
        : q.data?.map((p, i) => (
            <Animated.View key={p.productId} entering={FadeInRight.delay(i * 60).duration(400)}>
              <ProductCard product={p} width={cardW} />
            </Animated.View>
          ))}
    </ScrollView>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.primary} colors={[t.primary]} />}
    >
      {/* Header */}
      <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 64, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <View style={{ position: 'absolute', right: -50, top: -30, width: 200, height: 200, borderRadius: 100, backgroundColor: '#ffffff12' }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text variant="small" color="#ffffffcc">{greeting()} 👋</Text>
            <Text variant="h1" color="#fff" numberOfLines={1}>{profile?.businessName || profile?.name?.split(' ')[0]}</Text>
          </View>
          <IconButton
            icon={<Bell size={20} color="#fff" />}
            badge={unread}
            onPress={() => router.push('/notifications')}
            style={{ backgroundColor: '#ffffff22', borderColor: '#ffffff33' }}
          />
        </View>
        {t.isDealer && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start', backgroundColor: '#ffffff26', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 }}>
            <Store size={13} color="#fff" />
            <Text variant="caption" color="#fff">VERIFIED DEALER · WHOLESALE PRICING</Text>
          </View>
        )}
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: -30 }}>
        {/* Search */}
        <ScalePressable onPress={() => router.push({ pathname: '/shop', params: { focus: '1' } })} scaleTo={0.98}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 56, borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 18, borderWidth: 1, borderColor: t.border, elevation: 6, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }}>
          <Search size={20} color={t.textSubtle} />
          <Text subtle style={{ flex: 1 }}>Search purifiers, filters, pumps…</Text>
        </ScalePressable>

        {/* Dealer summary */}
        {t.isDealer && (
          <Animated.View entering={FadeInDown.duration(400)}>
            <Card style={{ marginTop: 18, flexDirection: 'row' }}>
              {[
                ['Bulk orders', String(dealerStats.count)],
                ['Units bought', String(dealerStats.units)],
                ['Total spend', inr(dealerStats.spend)],
              ].map(([label, value], i) => (
                <View key={label} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderColor: t.border }}>
                  <Text variant="h3" color={t.primary}>{value}</Text>
                  <Text variant="caption" muted>{label}</Text>
                </View>
              ))}
            </Card>
          </Animated.View>
        )}

        {/* Banners */}
        {!t.isDealer && (
          <View style={{ marginTop: 20 }}>
            <FlatList
              ref={bannerRef}
              data={BANNERS}
              horizontal
              pagingEnabled
              snapToInterval={width - 40}
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setBanner(Math.round(e.nativeEvent.contentOffset.x / (width - 40)))}
              keyExtractor={(b) => b.title}
              renderItem={({ item }) => {
                const Icon = item.icon;
                return (
                  <ScalePressable scaleTo={0.98} onPress={() => router.push({ pathname: '/shop', params: { category: item.category } })} style={{ width: width - 40 }}>
                    <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: 20, height: 150, overflow: 'hidden' }}>
                      <View style={{ position: 'absolute', right: -20, bottom: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: '#ffffff1f' }} />
                      <Icon size={84} color="#ffffff33" style={{ position: 'absolute', right: 18, top: 30 }} />
                      <Text variant="h1" color="#fff">{item.title}</Text>
                      <Text color="#ffffffdd" style={{ marginTop: 4 }}>{item.text}</Text>
                      <View style={{ marginTop: 'auto', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99 }}>
                        <Text variant="small" color={item.colors[1]} style={{ fontWeight: '700' }}>{item.cta}</Text>
                        <ChevronRight size={14} color={item.colors[1]} />
                      </View>
                    </LinearGradient>
                  </ScalePressable>
                );
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 }}>
              {BANNERS.map((_, i) => (
                <View key={i} style={{ height: 6, borderRadius: 3, width: i === banner ? 20 : 6, backgroundColor: i === banner ? t.primary : t.border }} />
              ))}
            </View>
          </View>
        )}

        {/* Categories */}
        <SectionHeader title="Categories" action="See all" onAction={() => router.push('/shop')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {(categories.data ?? Object.keys(CATEGORY_META).map((id) => ({ id, name: CATEGORY_META[id].short }))).map((c, i) => {
            const meta = CATEGORY_META[c.id] ?? CATEGORY_META['ro-purifiers'];
            const Icon = meta.icon;
            return (
              <Animated.View key={c.id} entering={FadeInDown.delay(i * 50).duration(350)} style={{ width: (width - 40 - 24) / 3 }}>
                <ScalePressable haptic onPress={() => router.push({ pathname: '/shop', params: { category: c.id } })}
                  style={{ alignItems: 'center', gap: 8, paddingVertical: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
                  <LinearGradient colors={t.isDark ? [t.surfaceAlt, t.surfaceAlt] : meta.tint} style={{ width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={24} color={t.isDark ? t.primary : '#0F172A'} />
                  </LinearGradient>
                  <Text variant="small" numberOfLines={1} style={{ fontWeight: '600' }}>{c.name}</Text>
                </ScalePressable>
              </Animated.View>
            );
          })}
        </View>

        <SectionHeader title={t.isDealer ? 'Top wholesale picks' : 'Bestsellers'} action="View all" onAction={() => router.push({ pathname: '/shop', params: { sort: 'popular' } })} />
        {shelf(popular)}

        {/* Service CTA */}
        <ScalePressable scaleTo={0.98} onPress={() => router.push('/service/book')} style={{ marginTop: 26 }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' }}>
              <Wrench size={26} color="#B45309" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="h3">Book a technician</Text>
              <Text variant="small" muted>Installation · Repair · Filter change · AMC</Text>
            </View>
            <ChevronRight size={20} color={t.textSubtle} />
          </Card>
        </ScalePressable>

        {/* Become dealer CTA */}
        {profile?.role === 'CUSTOMER' && (
          <ScalePressable scaleTo={0.98} onPress={() => router.push('/dealer/apply')} style={{ marginTop: 14 }}>
            <LinearGradient colors={['#7C3AED', '#C026D3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: radius.lg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Store size={28} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text variant="h3" color="#fff">{profile.dealerStatus === 'PENDING' ? 'Dealer application in review' : 'Own a shop? Become a dealer'}</Text>
                <Text variant="small" color="#ffffffcc">Up to 22% lower wholesale prices</Text>
              </View>
              <ChevronRight size={20} color="#fff" />
            </LinearGradient>
          </ScalePressable>
        )}

        <SectionHeader title="Top rated RO purifiers" action="View all" onAction={() => router.push({ pathname: '/shop', params: { category: 'ro-purifiers' } })} />
        {shelf(purifiers)}
      </View>
    </ScrollView>
  );
}
