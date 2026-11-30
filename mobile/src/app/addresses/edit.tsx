import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { MapPinned } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Switch, View } from 'react-native';
import { z } from 'zod';
import { MapPicker } from '@/components/MapPicker';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { ScalePressable } from '@/components/ui/Pressable';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAddresses, useSaveAddress } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { radius, useTheme } from '@/theme';

const schema = z.object({
  label: z.string().min(1),
  fullName: z.string().trim().min(2, 'Enter the receiver name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  line1: z.string().trim().min(3, 'Enter house / street'),
  line2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().trim().min(2, 'Enter city'),
  state: z.string().trim().min(2, 'Enter state'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit pincode'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  defaultAddress: z.boolean(),
});
type Form = z.infer<typeof schema>;

export default function EditAddress() {
  const t = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data } = useAddresses();
  const save = useSaveAddress();
  const [mapOpen, setMapOpen] = useState(false);
  const { control, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { label: 'Home', fullName: profile?.name ?? '', phone: profile?.phone ?? '', line1: '', line2: '', landmark: '', city: '', state: '', pincode: '', defaultAddress: false },
  });
  const lat = watch('latitude');
  const label = watch('label');

  useEffect(() => {
    const a = data?.find((x) => x.addressId === id);
    if (a) reset({ ...a, line2: a.line2 ?? '', landmark: a.landmark ?? '' });
  }, [data, id, reset]);

  const submit = async (f: Form) => {
    try {
      await save.mutateAsync({ id, data: f });
      toast('Address saved');
      router.back();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const field = (name: keyof Form, label: string, props: object = {}) => (
    <Controller control={control} name={name} render={({ field: f }) => (
      <Input label={label} value={String(f.value ?? '')} onChangeText={f.onChange} onBlur={f.onBlur} error={errors[name]?.message} {...props} />
    )} />
  );

  return (
    <>
      <Header title={id ? 'Edit address' : 'New address'} />
      <Screen scroll footer={<Button title="Save address" loading={save.isPending} onPress={handleSubmit(submit)} />}>
        <ScalePressable onPress={() => setMapOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.lg, backgroundColor: t.primarySoft, marginBottom: 18 }}>
          <MapPinned size={26} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" color={t.primary}>{lat ? 'Location pinned ✓' : 'Pick location on map'}</Text>
            <Text variant="small" muted>Auto-fills street, city & pincode (OpenStreetMap)</Text>
          </View>
        </ScalePressable>
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['Home', 'Work', 'Shop', 'Other'].map((l) => <Chip key={l} label={l} active={label === l} onPress={() => setValue('label', l)} />)}
          </View>
          {field('fullName', 'Receiver name')}
          {field('phone', 'Mobile number', { keyboardType: 'phone-pad', maxLength: 10 })}
          {field('line1', 'House no., building, street')}
          {field('line2', 'Area / locality (optional)')}
          {field('landmark', 'Landmark (optional)')}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>{field('city', 'City')}</View>
            <View style={{ flex: 1 }}>{field('pincode', 'Pincode', { keyboardType: 'number-pad', maxLength: 6 })}</View>
          </View>
          {field('state', 'State')}
          <Controller control={control} name="defaultAddress" render={({ field: f }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="bodyStrong">Make this my default address</Text>
              <Switch value={f.value} onValueChange={f.onChange} trackColor={{ true: t.primary }} />
            </View>
          )} />
        </View>
      </Screen>
      <MapPicker
        visible={mapOpen}
        onClose={() => setMapOpen(false)}
        initial={lat ? { latitude: lat, longitude: watch('longitude') ?? 0 } : undefined}
        onPick={(p) => {
          setValue('latitude', p.latitude);
          setValue('longitude', p.longitude);
          if (p.line1) setValue('line1', p.line1, { shouldValidate: true });
          if (p.city) setValue('city', p.city, { shouldValidate: true });
          if (p.state) setValue('state', p.state, { shouldValidate: true });
          if (p.pincode) setValue('pincode', p.pincode.replace(/\s/g, ''), { shouldValidate: true });
          setMapOpen(false);
        }}
      />
    </>
  );
}
