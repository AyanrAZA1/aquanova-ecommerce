import { Tabs } from 'expo-router';
import { Home, LayoutGrid, Package, ShoppingCart, UserRound } from 'lucide-react-native';
import { View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useCartCount } from '@/store/cart';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const t = useTheme();
  const count = useCartCount();
  const icon = (Icon: typeof Home, badge?: number) =>
    function TabIcon({ color, focused }: { color: unknown; focused: boolean }) {
      return (
        <View>
          <View style={{ paddingHorizontal: 16, paddingVertical: 4, borderRadius: 14, backgroundColor: focused ? t.primarySoft : 'transparent' }}>
            <Icon size={22} color={String(color)} strokeWidth={focused ? 2.4 : 2} />
          </View>
          {!!badge && (
            <View style={{ position: 'absolute', right: 6, top: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: t.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
              <Text variant="caption" color="#fff" style={{ fontSize: 10 }}>{badge}</Text>
            </View>
          )}
        </View>
      );
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textSubtle,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border, height: 68, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(Home) }} />
      <Tabs.Screen name="shop" options={{ title: t.isDealer ? 'Wholesale' : 'Shop', tabBarIcon: icon(LayoutGrid) }} />
      <Tabs.Screen name="cart" options={{ title: t.isDealer ? 'Bulk cart' : 'Cart', tabBarIcon: icon(ShoppingCart, count) }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: icon(Package) }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon(UserRound) }} />
    </Tabs>
  );
}
