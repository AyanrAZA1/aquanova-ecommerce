import { router } from 'expo-router';
import { Plus, Star } from 'lucide-react-native';
import { View } from 'react-native';
import { toast } from '@/components/Toast';
import { ScalePressable } from '@/components/ui/Pressable';
import { Text } from '@/components/ui/Text';
import { inr } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cart';
import { radius, shadow, useTheme } from '@/theme';
import { ProductImage } from './ProductImage';

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const t = useTheme();
  const add = useCartStore((s) => s.add);
  const wholesale = product.priceType === 'WHOLESALE';
  return (
    <ScalePressable
      onPress={() => router.push(`/product/${product.productId}`)}
      scaleTo={0.97}
      style={[{ width, backgroundColor: t.surface, borderRadius: radius.lg, padding: 8, borderWidth: t.isDark ? 1 : 0, borderColor: t.border }, shadow(t.isDark, 1)]}
    >
      <View>
        <ProductImage uri={product.imageUrl} category={product.category} rounded={14} />
        {!!product.discountPercent && product.discountPercent > 0 && (
          <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: wholesale ? t.primary : '#10B981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
            <Text variant="caption" color="#fff">{product.discountPercent}% OFF</Text>
          </View>
        )}
        {!product.inStock && (
          <View style={{ position: 'absolute', inset: 0, backgroundColor: '#ffffffaa', borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="small" color="#0B1220" style={{ fontWeight: '700' }}>Out of stock</Text>
          </View>
        )}
      </View>
      <View style={{ paddingHorizontal: 4, paddingTop: 10, gap: 4 }}>
        <Text variant="small" numberOfLines={2} style={{ fontWeight: '600', minHeight: 34 }}>{product.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Star size={12} color="#F59E0B" fill="#F59E0B" />
          <Text variant="caption" muted>{product.rating?.toFixed(1)} ({product.reviewCount})</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 2 }}>
          <View>
            {wholesale && <Text variant="caption" color={t.primary}>DEALER · MIN {product.minOrderQty}</Text>}
            <Text variant="h3">{inr(product.price)}</Text>
            <Text variant="caption" subtle style={{ textDecorationLine: 'line-through' }}>{inr(product.mrp)}</Text>
          </View>
          {product.inStock && (
            <ScalePressable
              haptic
              onPress={() => {
                add(product);
                toast(`${product.name} added to cart`);
              }}
              style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}
            >
              <Plus size={18} color="#fff" />
            </ScalePressable>
          )}
        </View>
      </View>
    </ScalePressable>
  );
}
