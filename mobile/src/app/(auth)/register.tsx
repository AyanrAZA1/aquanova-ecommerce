import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { Gift, Lock, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { z } from 'zod';
import { AuthHero } from '@/components/AuthHero';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { api, errorMessage } from '@/lib/api';
import { auth } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';
import { useAuthStore } from '@/store/auth';
import { useTheme } from '@/theme';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  password: z.string().min(6, 'At least 6 characters'),
  referredBy: z.string().trim().max(10).optional(),
});
type Form = z.infer<typeof schema>;

export default function Register() {
  const t = useTheme();
  const setProfile = useAuthStore((s) => s.setProfile);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', password: '', referredBy: '' },
  });

  const onSubmit = async (f: Form) => {
    setError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, f.email, f.password);
      await updateProfile(cred.user, { displayName: f.name });
      // creates users/{uid} in Firestore - the backend decides the role (always CUSTOMER here)
      const { data } = await api.post<UserProfile>('/auth/register', { name: f.name, phone: f.phone, referredBy: f.referredBy || undefined });
      setProfile(data);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const field = (name: keyof Form, label: string, icon: React.ReactNode, props: object = {}) => (
    <Controller control={control} name={name} render={({ field: f }) => (
      <Input label={label} value={f.value} onChangeText={f.onChange} onBlur={f.onBlur} error={errors[name]?.message} icon={icon} {...props} />
    )} />
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <AuthHero title="Create account" subtitle="Join AquaNova in under a minute" />
        <Animated.View entering={FadeInDown.duration(450)} style={{ marginTop: -28, marginHorizontal: 20, gap: 16 }}>
          <View style={{ backgroundColor: t.surface, borderRadius: 24, padding: 20, gap: 14, borderWidth: t.isDark ? 1 : 0, borderColor: t.border, elevation: 4 }}>
            {field('name', 'Full name', <User size={18} color={t.textSubtle} />, { placeholder: 'Rahul Sharma', autoCapitalize: 'words' })}
            {field('email', 'Email', <Mail size={18} color={t.textSubtle} />, { placeholder: 'you@example.com', keyboardType: 'email-address', autoCapitalize: 'none' })}
            {field('phone', 'Mobile number', <Phone size={18} color={t.textSubtle} />, { placeholder: '9876543210', keyboardType: 'phone-pad', maxLength: 10 })}
            {field('password', 'Password', <Lock size={18} color={t.textSubtle} />, { placeholder: 'Min. 6 characters', secureTextEntry: true })}
            {field('referredBy', 'Referral code (optional)', <Gift size={18} color={t.textSubtle} />, { placeholder: 'e.g. 7KQ2XA', autoCapitalize: 'characters' })}
            {error && <Text variant="small" color={t.danger}>{error}</Text>}
            <Button title="Create account" loading={isSubmitting} onPress={handleSubmit(onSubmit)} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Text muted>Already have an account?</Text>
            <Text color={t.primary} style={{ fontWeight: '700' }} onPress={() => router.back()}>Sign in</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
