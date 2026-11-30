import { router } from 'expo-router';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { Alert, View } from 'react-native';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAddresses, useDeleteAddress } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { useTheme } from '@/theme';

export default function Addresses() {
  const t = useTheme();
  const { data } = useAddresses();
  const del = useDeleteAddress();
  return (
    <>
      <Header title="Saved addresses" />
      <Screen scroll footer={<Button title="Add new address" icon={<Plus size={18} color="#fff" />} onPress={() => router.push('/addresses/edit')} />}>
        {data?.length === 0 && <EmptyState icon={<MapPin size={40} color={t.primary} />} title="No addresses yet" text="Add one with the map to speed up checkout." />}
        <View style={{ gap: 12 }}>
          {data?.map((a) => (
            <Card key={a.addressId} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text variant="bodyStrong" style={{ flex: 1 }}>{a.label} {a.defaultAddress ? '· Default' : ''}</Text>
                <Pencil size={18} color={t.textMuted} onPress={() => router.push({ pathname: '/addresses/edit', params: { id: a.addressId } })} />
                <Trash2 size={18} color={t.danger} style={{ marginLeft: 12 }} onPress={() =>
                  Alert.alert('Delete address?', '', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => del.mutate(a.addressId, { onError: (e) => toast(errorMessage(e), 'error') }) }])} />
              </View>
              <Text>{a.fullName} · {a.phone}</Text>
              <Text variant="small" muted>{[a.line1, a.line2, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(', ')}</Text>
              {a.latitude && <Text variant="caption" color={t.success}>📍 Pinned on map</Text>}
            </Card>
          ))}
        </View>
      </Screen>
    </>
  );
}
