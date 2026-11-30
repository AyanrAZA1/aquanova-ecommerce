import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, Store, XCircle } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useApplyDealer, useMyDealerApplication } from '@/hooks/queries';
import { errorMessage } from '@/lib/api';
import { shortDate } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { useTheme } from '@/theme';

const schema = z.object({
  businessName: z.string().trim().min(2, 'Enter your business name'),
  gstNumber: z.string().trim().toUpperCase().regex(/^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Enter a valid GSTIN or leave empty'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  city: z.string().trim().min(2, 'Enter city'),
  businessAddress: z.string().trim().min(5, 'Enter shop address'),
  yearsInBusiness: z.string().optional(),
  message: z.string().max(500).optional(),
});
type Form = z.infer<typeof schema>;

export default function DealerApply() {
  const t = useTheme();
  const { profile, refreshProfile } = useAuthStore();
  const existing = useMyDealerApplication();
  const apply = useApplyDealer();
  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { businessName: '', gstNumber: '', phone: profile?.phone ?? '', city: '', businessAddress: '', yearsInBusiness: '', message: '' },
  });

  const submit = async (f: Form) => {
    try {
      await apply.mutateAsync(f);
      await refreshProfile();
      toast('Application submitted');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const app = existing.data;
  if (profile?.role === 'DEALER') {
    return (<><Header title="Dealer account" /><EmptyState icon={<Store size={40} color={t.primary} />} title="You're a verified dealer" text={`Wholesale prices are active for ${profile.businessName}.`} /></>);
  }
  if (app?.status === 'PENDING') {
    return (
      <>
        <Header title="Dealer application" />
        <Screen>
          <EmptyState icon={<Clock size={40} color={t.primary} />} title="Under review" text={`Your application for ${app.businessName} was submitted on ${shortDate(app.createdAt)}. We'll notify you as soon as it's approved.`} />
          <Button title="Check status" variant="outline" onPress={async () => { await existing.refetch(); const p = await refreshProfile(); if (p?.role === 'DEALER') toast('Approved! Log in as dealer to see wholesale prices.'); }} />
        </Screen>
      </>
    );
  }

  const field = (name: keyof Form, label: string, props: object = {}) => (
    <Controller control={control} name={name} render={({ field: f }) => (
      <Input label={label} value={f.value ?? ''} onChangeText={f.onChange} onBlur={f.onBlur} error={errors[name]?.message} {...props} />
    )} />
  );

  return (
    <>
      <Header title="Become a dealer" subtitle="Get wholesale pricing on 60+ products" />
      <Screen scroll footer={<Button title="Submit application" loading={apply.isPending} onPress={handleSubmit(submit)} />}>
        {app?.status === 'REJECTED' && (
          <Card style={{ flexDirection: 'row', gap: 10, marginBottom: 16, backgroundColor: '#F43F5E14' }}>
            <XCircle size={20} color={t.danger} />
            <Text variant="small" style={{ flex: 1 }}>Your previous application was not approved{app.adminNote ? `: ${app.adminNote}` : '.'} You can apply again.</Text>
          </Card>
        )}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
          {[['22%', 'lower prices'], ['Bulk', 'ordering'], ['Free', 'delivery']].map(([a, b]) => (
            <View key={b} style={{ flex: 1, padding: 14, borderRadius: 16, backgroundColor: '#7C3AED14', alignItems: 'center' }}>
              <Text variant="h2" color="#7C3AED">{a}</Text>
              <Text variant="caption" muted>{b}</Text>
            </View>
          ))}
        </View>
        <View style={{ gap: 14 }}>
          {field('businessName', 'Business / shop name')}
          {field('gstNumber', 'GSTIN (optional)', { autoCapitalize: 'characters', maxLength: 15 })}
          {field('phone', 'Business mobile', { keyboardType: 'phone-pad', maxLength: 10 })}
          {field('city', 'City')}
          {field('businessAddress', 'Shop address', { multiline: true })}
          {field('yearsInBusiness', 'Years in business (optional)', { keyboardType: 'number-pad' })}
          {field('message', 'Anything else? (optional)', { multiline: true })}
        </View>
      </Screen>
    </>
  );
}
