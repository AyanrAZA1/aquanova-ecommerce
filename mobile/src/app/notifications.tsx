import { router } from 'expo-router';
import { Bell, CheckCheck, Package, Store, Tag, Wrench } from 'lucide-react-native';
import { RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Header } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useMarkAllRead, useNotifications } from '@/hooks/queries';
import { timeAgo } from '@/lib/format';
import { useTheme } from '@/theme';

const ICONS = { ORDER: Package, SERVICE: Wrench, DEALER: Store, PROMO: Tag };

export default function Notifications() {
  const t = useTheme();
  const { data, refetch, isRefetching } = useNotifications();
  const markAll = useMarkAllRead();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="Notifications" right={<IconButton icon={<CheckCheck size={20} color={t.primary} />} onPress={() => markAll.mutate()} />} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 10 }} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} colors={[t.primary]} />}>
        {data?.length === 0 && <EmptyState icon={<Bell size={40} color={t.primary} />} title="You're all caught up" text="Order, service and dealer updates show up here." />}
        {data?.map((n, i) => {
          const Icon = ICONS[n.type] ?? Bell;
          return (
            <Animated.View key={n.notificationId} entering={FadeInDown.delay(i * 30)}>
              <Card
                onPress={() => n.type === 'ORDER' && n.refId ? router.push(`/order/${n.refId}`) : n.type === 'SERVICE' ? router.push('/service') : undefined}
                style={{ flexDirection: 'row', gap: 12, backgroundColor: n.read ? t.surface : t.primarySoft }}
              >
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={20} color={t.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="bodyStrong">{n.title}</Text>
                  <Text variant="small" muted>{n.body}</Text>
                  <Text variant="caption" subtle>{timeAgo(n.createdAt)}</Text>
                </View>
                {!n.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.primary, marginTop: 6 }} />}
              </Card>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}
