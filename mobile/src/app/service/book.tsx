import { router } from 'expo-router';
import { CalendarDays, Droplets, Filter, Hammer, ShieldCheck, Sparkles } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { ScalePressable } from '@/components/ui/Pressable';
import { Header, Screen, SectionHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAddresses, useCreateBooking, useMyOrders } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { radius, useTheme } from '@/theme';

const TYPES = [
  { value: 'INSTALLATION', label: 'Installation', icon: Droplets, price: 'Free with purchase' },
  { value: 'REPAIR', label: 'Repair', icon: Hammer, price: '₹349 visit' },
  { value: 'FILTER_CHANGE', label: 'Filter change', icon: Filter, price: 'From ₹999' },
  { value: 'AMC', label: 'AMC plan', icon: ShieldCheck, price: '₹2,499/yr' },
  { value: 'DEMO', label: 'Free demo', icon: Sparkles, price: 'Free' },
];
const SLOTS = ['9 AM – 12 PM', '12 PM – 3 PM', '3 PM – 6 PM', '6 PM – 8 PM'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function BookService() {
  const t = useTheme();
  const addresses = useAddresses();
  const orders = useMyOrders();
  const book = useCreateBooking();
  const [type, setType] = useState('INSTALLATION');
  const [product, setProduct] = useState('');
  const [issue, setIssue] = useState('');
  const dates = useMemo(() => Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }), []);
  const [date, setDate] = useState(iso(dates[0]));
  const [slot, setSlot] = useState(SLOTS[0]);
  const [addressId, setAddressId] = useState<string | null>(null);
  const purchased = useMemo(() => [...new Set((orders.data ?? []).flatMap((o) => o.items.map((i) => i.name)))].slice(0, 6), [orders.data]);

  useEffect(() => {
    if (!addressId && addresses.data?.length) setAddressId((addresses.data.find((a) => a.defaultAddress) ?? addresses.data[0]).addressId);
  }, [addresses.data, addressId]);

  const submit = async () => {
    if (!addressId) return toast('Add an address first', 'error');
    try {
      const b = await book.mutateAsync({ serviceType: type, productName: product.trim(), issueDescription: issue || undefined, preferredDate: date, timeSlot: slot, addressId });
      toast(`Booked! Ticket ${b.ticketNumber}`);
      router.replace('/service');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  return (
    <>
      <Header title="Book a service" subtitle="Certified AquaNova technicians" />
      <Screen scroll footer={<Button title="Confirm booking" loading={book.isPending} disabled={product.trim().length < 2 || !addressId} onPress={submit} />}>
        <Text variant="h3" style={{ marginBottom: 12 }}>What do you need?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {TYPES.map((s) => {
            const active = type === s.value;
            const Icon = s.icon;
            return (
              <ScalePressable key={s.value} haptic onPress={() => setType(s.value)}
                style={{ width: '31.5%', padding: 12, borderRadius: radius.md, gap: 6, alignItems: 'center', backgroundColor: active ? t.primarySoft : t.surface, borderWidth: 1.5, borderColor: active ? t.primary : t.border }}>
                <Icon size={24} color={active ? t.primary : t.textMuted} />
                <Text variant="small" center style={{ fontWeight: '700' }} color={active ? t.primary : t.text}>{s.label}</Text>
                <Text variant="caption" muted center>{s.price}</Text>
              </ScalePressable>
            );
          })}
        </View>

        <SectionHeader title="Product" />
        <Input placeholder="e.g. AquaNova Pro RO+UV+UF 8L" value={product} onChangeText={setProduct} />
        {purchased.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {purchased.map((n) => <Chip key={n} label={n.length > 26 ? n.slice(0, 26) + '…' : n} active={product === n} onPress={() => setProduct(n)} />)}
          </View>
        )}
        <View style={{ marginTop: 12 }}>
          <Input placeholder="Describe the issue (optional)" value={issue} onChangeText={setIssue} multiline maxLength={500} />
        </View>

        <SectionHeader title="Preferred date" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ marginHorizontal: -20, paddingHorizontal: 20 }}>
          {dates.map((d) => {
            const v = iso(d);
            const active = v === date;
            return (
              <ScalePressable key={v} haptic onPress={() => setDate(v)}
                style={{ width: 62, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center', backgroundColor: active ? t.primary : t.surface, borderWidth: 1, borderColor: active ? t.primary : t.border }}>
                <Text variant="caption" color={active ? '#ffffffcc' : t.textMuted}>{DAYS[d.getDay()]}</Text>
                <Text variant="h2" color={active ? '#fff' : t.text}>{d.getDate()}</Text>
              </ScalePressable>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {SLOTS.map((s) => <Chip key={s} label={s} active={slot === s} onPress={() => setSlot(s)} />)}
        </View>

        <SectionHeader title="Visit address" action="+ Add" onAction={() => router.push('/addresses/edit')} />
        <View style={{ gap: 10 }}>
          {addresses.data?.map((a) => (
            <Card key={a.addressId} onPress={() => setAddressId(a.addressId)} style={{ borderWidth: 1.5, borderColor: addressId === a.addressId ? t.primary : t.border }}>
              <Text variant="bodyStrong">{a.label} · {a.fullName}</Text>
              <Text variant="small" muted>{[a.line1, a.city, a.pincode].filter(Boolean).join(', ')}</Text>
            </Card>
          ))}
          {addresses.data?.length === 0 && <Text muted>No saved addresses yet.</Text>}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 16 }}>
          <CalendarDays size={16} color={t.textMuted} />
          <Text variant="small" muted>You'll get a push notification when a technician is assigned.</Text>
        </View>
      </Screen>
    </>
  );
}
