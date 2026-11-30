import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { ArrowUpDown, Check, PackageSearch, Search, X } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductCard } from '@/components/ProductCard';
import { IconButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScalePressable } from '@/components/ui/Pressable';
import { Sheet } from '@/components/ui/Sheet';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useCategories, useProducts } from '@/hooks/queries';
import { useSettingsStore } from '@/store/settings';
import { radius, useTheme } from '@/theme';

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
];

function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export default function Shop() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ category?: string; focus?: string; sort?: string }>();
  const [category, setCategory] = useState(params.category ?? 'all');
  const [sortBy, setSortBy] = useState(params.sort ?? 'popular');
  const [query, setQuery] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const keyword = useDebounced(query.trim());
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { recentSearches, addRecentSearch } = useSettingsStore();

  useEffect(() => { if (params.category) setCategory(params.category); }, [params.category]);
  useEffect(() => { if (params.sort) setSortBy(params.sort); }, [params.sort]);
  useEffect(() => { if (params.focus) setTimeout(() => inputRef.current?.focus(), 300); }, [params.focus]);
  useEffect(() => { if (keyword.length >= 3) addRecentSearch(keyword); }, [keyword, addRecentSearch]);

  const categories = useCategories();
  const products = useProducts({ category: category === 'all' ? undefined : category, keyword: keyword || undefined, sortBy });
  const items = useMemo(() => products.data?.pages.flatMap((p) => p.content) ?? [], [products.data]);
  const total = products.data?.pages[0]?.totalElements ?? 0;
  const cardW = (width - 40 - 14) / 2;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 20, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text variant="h1">{t.isDealer ? 'Wholesale catalog' : 'Shop'}</Text>
            <Text variant="small" muted>{products.isLoading ? 'Loading…' : `${total} products`}{t.isDealer ? ' · dealer prices' : ''}</Text>
          </View>
          <IconButton icon={<ArrowUpDown size={18} color={t.text} />} onPress={() => setSortOpen(true)} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, paddingHorizontal: 14 }}>
          <Search size={18} color={t.textSubtle} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Search products"
            placeholderTextColor={t.textSubtle}
            returnKeyType="search"
            style={{ flex: 1, color: t.text, fontSize: 15 }}
          />
          {!!query && <X size={18} color={t.textSubtle} onPress={() => setQuery('')} />}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 14 }} style={{ flexGrow: 0 }}>
        <Chip label="All" active={category === 'all'} onPress={() => setCategory('all')} />
        {categories.data?.map((c) => (
          <Chip key={c.id} label={c.name} active={category === c.id} onPress={() => setCategory(c.id)} />
        ))}
      </ScrollView>

      {!query && recentSearches.length > 0 && category === 'all' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, marginBottom: 10 }}>
          {recentSearches.map((s) => (
            <Text key={s} variant="small" muted onPress={() => setQuery(s)} style={{ backgroundColor: t.surfaceAlt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
              ↺ {s}
            </Text>
          ))}
        </View>
      )}

      {products.isLoading ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingHorizontal: 20 }}>
          {[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} width={cardW} />)}
        </View>
      ) : items.length === 0 ? (
        <EmptyState icon={<PackageSearch size={40} color={t.primary} />} title="No products found" text="Try a different search or category." />
      ) : (
        <Animated.View entering={FadeIn} style={{ flex: 1 }}>
          <FlashList
            data={items}
            numColumns={2}
            keyExtractor={(p) => p.productId}
            contentContainerStyle={{ paddingHorizontal: 13, paddingBottom: 24 }}
            onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
            onEndReachedThreshold={0.5}
            onRefresh={() => products.refetch()}
            refreshing={products.isRefetching && !products.isFetchingNextPage}
            ListFooterComponent={products.isFetchingNextPage ? <ActivityIndicator color={t.primary} style={{ margin: 16 }} /> : null}
            renderItem={({ item }) => (
              <View style={{ padding: 7 }}>
                <ProductCard product={item} width={cardW} />
              </View>
            )}
          />
        </Animated.View>
      )}

      <Sheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort by">
        {SORTS.map((s) => (
          <ScalePressable key={s.value} onPress={() => { setSortBy(s.value); setSortOpen(false); }}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
            <Text variant="bodyStrong" color={sortBy === s.value ? t.primary : t.text}>{s.label}</Text>
            {sortBy === s.value && <Check size={20} color={t.primary} />}
          </ScalePressable>
        ))}
      </Sheet>
    </View>
  );
}
