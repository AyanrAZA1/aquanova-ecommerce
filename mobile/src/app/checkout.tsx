import { router } from 'expo-router';
import { Banknote, Check, CreditCard, MapPin, Plus } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScalePressable } from '@/components/ui/Pressable';
import { Divider, Header, Row, Screen, SectionHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAddresses, useCheckout, useQuote } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { inr } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { radius, useTheme } from '@/theme';

export default function Checkout() {
  const t = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const { items, clear } = useCartStore();
  const lines = useMemo(() => items.map((i) => ({ productId: i.productId, quantity: i.quantity })), [items]);
  const quote = useQuote(lines);
  const addresses = useAddresses();
  const checkout = useCheckout();
  const [addressId, setAddressId] = useState<string | null>(null);
  const [method, setMethod] = useState<'RAZORPAY' | 'COD'>('RAZORPAY');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!addressId && addresses.data?.length) setAddressId((addresses.data.find((a) => a.defaultAddress) ?? addresses.data[0]).addressId);
  }, [addresses.data, addressId]);

  const place = async () => {
    if (!addressId) return;
    try {
      const res = await checkout.mutateAsync({ items: lines, addressId, paymentMethod: method, notes: notes || undefined });
      if (method === 'COD') {
        clear();
        router.replace({ pathname: '/order-success', params: { id: res.order.orderId, number: res.order.orderNumber, total: String(res.order.totalAmount) } });
      } else {
        router.push({
          pathname: '/payment',
          params: {
            orderId: res.order.orderId, orderNumber: res.order.orderNumber, razorpayOrderId: res.razorpayOrderId!, keyId: res.razorpayKeyId!,
            amount: String(res.amountInPaise), name: profile?.name ?? '', email: profile?.email ?? '', phone: profile?.phone ?? '',
          },
        });
      }
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const methods = [
    { value: 'RAZORPAY' as const, title: 'Pay online', text: 'UPI, cards, netbanking · Razorpay', icon: CreditCard },
    { value: 'COD' as const, title: 'Cash on delivery', text: 'Pay when your order arrives', icon: Banknote },
  ];

  return (
    <>
      <Header title="Checkout" subtitle={t.isDealer ? 'Wholesale order' : undefined} />
      <Screen scroll footer={
        <Button title={method === 'COD' ? `Place order · ${inr(quote.data?.totalAmount)}` : `Pay ${inr(quote.data?.totalAmount)}`}
          loading={checkout.isPending} disabled={!addressId || !quote.data?.orderable} onPress={place} />
      }>
        <SectionHeader title="Deliver to" action="+ Add new" onAction={() => router.push('/addresses/edit')} />
        {addresses.data?.length === 0 && (
          <ScalePressable onPress={() => router.push('/addresses/edit')}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.primary }}>
              <Plus color={t.primary} />
              <Text variant="bodyStrong" color={t.primary}>Add a delivery address</Text>
            </Card>
          </ScalePressable>
        )}
        <View style={{ gap: 10 }}>
          {addresses.data?.map((a) => {
            const active = a.addressId === addressId;
            return (
              <Card key={a.addressId} onPress={() => setAddressId(a.addressId)} style={{ flexDirection: 'row', gap: 12, borderWidth: 1.5, borderColor: active ? t.primary : t.border }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: active ? t.primary : t.border, alignItems: 'center', justifyContent: 'center', marginTop: 2, backgroundColor: active ? t.primary : 'transparent' }}>
                  {active && <Check size={12} color="#fff" strokeWidth={3} />}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text variant="bodyStrong">{a.fullName}</Text>
                    <Text variant="caption" color={t.primary} style={{ backgroundColor: t.primarySoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>{a.label}</Text>
                  </View>
                  <Text variant="small" muted>{[a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', ')}</Text>
                  <Text variant="small" muted>📞 {a.phone}</Text>
                </View>
                {a.latitude ? <MapPin size={16} color={t.success} /> : null}
              </Card>
            );
          })}
        </View>

        <SectionHeader title="Payment method" />
        <View style={{ gap: 10 }}>
          {methods.map((m) => {
            const active = method === m.value;
            const Icon = m.icon;
            return (
              <Card key={m.value} onPress={() => setMethod(m.value)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, borderColor: active ? t.primary : t.border }}>
                <View style={{ width: 46, height: 46, borderRadius: radius.md, backgroundColor: active ? t.primarySoft : t.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={22} color={active ? t.primary : t.textMuted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{m.title}</Text>
                  <Text variant="small" muted>{m.text}</Text>
                </View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: active ? t.primary : t.border, alignItems: 'center', justifyContent: 'center' }}>
                  {active && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.primary }} />}
                </View>
              </Card>
            );
          })}
        </View>

        <SectionHeader title="Order summary" />
        <Card>
          {quote.data?.lines.map((l) => (
            <Row key={l.productId} label={`${l.name} × ${l.quantity}`} value={inr(l.lineTotal)} />
          ))}
          <Divider />
          <Row label="Subtotal" value={inr(quote.data?.subtotal)} />
          <Row label="Delivery" value={quote.data?.deliveryFee ? inr(quote.data.deliveryFee) : 'FREE'} color={quote.data?.deliveryFee ? undefined : t.success} />
          {!!quote.data?.savings && <Row label="You save" value={`− ${inr(quote.data.savings)}`} color={t.success} />}
          <Divider />
          <Row label="To pay" value={inr(quote.data?.totalAmount)} strong />
        </Card>
        <View style={{ marginTop: 16 }}>
          <Input placeholder="Delivery instructions (optional)" value={notes} onChangeText={setNotes} maxLength={300} />
        </View>
      </Screen>
    </>
  );
}
