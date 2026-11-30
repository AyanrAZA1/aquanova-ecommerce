import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { BadgeCheck, ChevronLeft, Maximize2, RotateCcw, Share2, ShieldCheck, ShoppingCart, Star, Truck, Wrench } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, Share, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lightbox } from '@/components/Lightbox';
import { ProductImage } from '@/components/ProductImage';
import { toast } from '@/components/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { ScalePressable } from '@/components/ui/Pressable';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useProduct } from '@/hooks/queries';
import { inr } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { radius, useTheme } from '@/theme';

export default function ProductDetail() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, isLoading } = useProduct(id);
  const add = useCartStore((s) => s.add);
  const inCart = useCartStore((s) => s.items.find((i) => i.productId === id)?.quantity ?? 0);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [tab, setTab] = useState<'features' | 'specs'>('features');

  useEffect(() => { if (p) setQty(p.minOrderQty || 1); }, [p]);

  if (isLoading || !p) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: 20, paddingTop: insets.top + 60, gap: 16 }}>
        <Skeleton style={{ width: '100%', aspectRatio: 1, borderRadius: radius.xl }} />
        <Skeleton style={{ width: '70%', height: 24 }} />
        <Skeleton style={{ width: '40%', height: 24 }} />
      </View>
    );
  }

  const wholesale = p.priceType === 'WHOLESALE';
  const addToCart = (goToCart: boolean) => {
    add(p, qty);
    toast(`${qty} × ${p.name} added`);
    if (goToCart) router.push('/cart');
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <LinearGradient colors={t.isDark ? [t.surfaceAlt, t.bg] : ['#E6F6FB', t.bg]} style={{ paddingTop: insets.top + 64, paddingBottom: 10, alignItems: 'center' }}>
          <ScalePressable onPress={() => p.imageUrl && setZoom(true)} scaleTo={0.98}>
            <Animated.View entering={FadeInUp.springify().damping(16)}>
              <ProductImage uri={p.imageUrl} category={p.category} size={width - 64} rounded={28} />
            </Animated.View>
            {p.imageUrl && (
              <View style={{ position: 'absolute', right: 12, bottom: 12, backgroundColor: '#0B1220aa', borderRadius: 12, padding: 8 }}>
                <Maximize2 size={16} color="#fff" />
              </View>
            )}
          </ScalePressable>
        </LinearGradient>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={{ paddingHorizontal: 20, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {p.brand && <Text variant="caption" color={t.primary}>{p.brand.toUpperCase()}</Text>}
            {wholesale && <Badge label="Dealer pricing" tone="violet" />}
            {!p.inStock ? <Badge label="Out of stock" tone="red" /> : p.stock <= 5 ? <Badge label={`Only ${p.stock} left`} tone="amber" /> : null}
          </View>
          <Text variant="h1">{p.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
              <Text variant="caption" color="#fff">{p.rating?.toFixed(1)}</Text>
              <Star size={11} color="#fff" fill="#fff" />
            </View>
            <Text variant="small" muted>{p.reviewCount} ratings</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 6 }}>
            <Text variant="display">{inr(p.price)}</Text>
            <Text muted style={{ textDecorationLine: 'line-through', marginBottom: 5 }}>{inr(p.mrp)}</Text>
            {!!p.discountPercent && <Text variant="bodyStrong" color={t.success} style={{ marginBottom: 5 }}>{p.discountPercent}% off</Text>}
          </View>
          {wholesale && p.retailPrice && (
            <View style={{ backgroundColor: t.primarySoft, borderRadius: radius.md, padding: 12, gap: 2 }}>
              <Text variant="small" color={t.primary} style={{ fontWeight: '700' }}>
                You save {inr(p.retailPrice - p.price)} per unit vs retail ({inr(p.retailPrice)})
              </Text>
              <Text variant="small" muted>Minimum order quantity: {p.minOrderQty} units</Text>
            </View>
          )}
          <Text muted style={{ lineHeight: 22 }}>{p.description}</Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
            {[
              { icon: Truck, label: wholesale ? 'Free bulk delivery' : 'Free delivery ₹999+' },
              { icon: ShieldCheck, label: `${p.warrantyMonths ?? 12} mo warranty` },
              { icon: Wrench, label: 'Free installation' },
            ].map(({ icon: Icon, label }) => (
              <View key={label} style={{ flex: 1, alignItems: 'center', gap: 6, padding: 12, borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
                <Icon size={20} color={t.primary} />
                <Text variant="caption" muted center>{label}</Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 20, marginTop: 14, borderBottomWidth: 1, borderColor: t.border }}>
            {(['features', 'specs'] as const).map((k) => (
              <Text key={k} variant="bodyStrong" onPress={() => setTab(k)} color={tab === k ? t.primary : t.textMuted}
                style={{ paddingBottom: 10, borderBottomWidth: 2, borderColor: tab === k ? t.primary : 'transparent' }}>
                {k === 'features' ? 'Highlights' : 'Specifications'}
              </Text>
            ))}
          </View>
          {tab === 'features' ? (
            <View style={{ gap: 10, marginTop: 4 }}>
              {p.features?.map((f) => (
                <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <BadgeCheck size={18} color={t.success} />
                  <Text style={{ flex: 1 }}>{f}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: t.border }}>
              {Object.entries(p.specs ?? {}).map(([k, v], i) => (
                <View key={k} style={{ flexDirection: 'row', padding: 12, backgroundColor: i % 2 ? t.surface : t.surfaceAlt }}>
                  <Text variant="small" muted style={{ flex: 1 }}>{k}</Text>
                  <Text variant="small" style={{ flex: 1.3, fontWeight: '600' }}>{v}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <RotateCcw size={16} color={t.textMuted} />
            <Text variant="small" muted>7-day replacement on manufacturing defects</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* floating top bar */}
      <View style={{ position: 'absolute', top: insets.top + 8, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconButton icon={<ChevronLeft size={22} color={t.text} />} onPress={() => router.back()} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <IconButton icon={<Share2 size={18} color={t.text} />} onPress={() => Share.share({ message: `Check out ${p.name} for ${inr(p.price)} on AquaNova!` })} />
          <IconButton icon={<ShoppingCart size={18} color={t.text} />} badge={inCart} onPress={() => router.push('/cart')} />
        </View>
      </View>

      {/* bottom action bar */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 14, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border, gap: 12 }}>
        {p.inStock ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="small" muted>{wholesale ? `Quantity (min ${p.minOrderQty})` : 'Quantity'}</Text>
              <QuantityStepper value={qty} min={p.minOrderQty || 1} max={p.stock} onChange={(v) => setQty(Math.max(v, p.minOrderQty || 1))} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Button title="Add to cart" variant="secondary" style={{ flex: 1 }} onPress={() => addToCart(false)} />
              <Button title={`Buy · ${inr(p.price * qty)}`} style={{ flex: 1.3 }} onPress={() => addToCart(true)} />
            </View>
          </>
        ) : (
          <Button title="Currently out of stock" disabled />
        )}
      </View>

      <Lightbox uri={p.imageUrl} visible={zoom} onClose={() => setZoom(false)} />
    </View>
  );
}
