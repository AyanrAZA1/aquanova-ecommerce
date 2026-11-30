import { router } from 'expo-router';
import { CalendarClock, MapPin, Phone, Plus, UserCog, Wrench } from 'lucide-react-native';
import { Alert, RefreshControl, ScrollView, View } from 'react-native';
import { toast } from '@/components/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Header } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useCancelBooking, useMyBookings } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { pretty } from '@/lib/format';
import { useTheme } from '@/theme';

export default function ServiceList() {
  const t = useTheme();
  const { data, refetch, isRefetching } = useMyBookings();
  const cancel = useCancelBooking();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="Service requests" right={<IconButton icon={<Plus size={20} color={t.primary} />} onPress={() => router.push('/service/book')} />} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12 }} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} colors={[t.primary]} />}>
        {data?.length === 0 && <EmptyState icon={<Wrench size={40} color={t.primary} />} title="No service requests" action="Book a service" onAction={() => router.push('/service/book')} />}
        {data?.map((b) => (
          <Card key={b.bookingId} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text variant="h3">{pretty(b.serviceType)}</Text>
                <Text variant="caption" muted>{b.ticketNumber}</Text>
              </View>
              <Badge status={b.status} />
            </View>
            <Text variant="small" muted>{b.productName}{b.issueDescription ? ` — ${b.issueDescription}` : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><CalendarClock size={15} color={t.primary} /><Text variant="small">{b.preferredDate} · {b.timeSlot}</Text></View>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><MapPin size={15} color={t.primary} /><Text variant="small" numberOfLines={1} style={{ flex: 1 }}>{[b.address?.line1, b.address?.city].filter(Boolean).join(', ')}</Text></View>
            {b.technicianName && (
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: t.primarySoft, padding: 12, borderRadius: 14 }}>
                <UserCog size={18} color={t.primary} />
                <Text variant="small" style={{ flex: 1, fontWeight: '600' }}>Technician: {b.technicianName}</Text>
                {b.technicianPhone && <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}><Phone size={14} color={t.primary} /><Text variant="small" color={t.primary}>{b.technicianPhone}</Text></View>}
              </View>
            )}
            {b.adminNote && <Text variant="small" muted>Note: {b.adminNote}</Text>}
            {(b.status === 'REQUESTED' || b.status === 'ASSIGNED') && (
              <Button title="Cancel request" variant="outline" size="sm" onPress={() =>
                Alert.alert('Cancel this request?', '', [{ text: 'No' }, { text: 'Yes, cancel', style: 'destructive', onPress: () => cancel.mutate(b.bookingId, { onError: (e) => toast(errorMessage(e), 'error') }) }])} />
            )}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
