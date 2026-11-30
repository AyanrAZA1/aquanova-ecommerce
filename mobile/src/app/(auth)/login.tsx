import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { Lock, Mail, Store, User } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { z } from 'zod';
import { AuthHero } from '@/components/AuthHero';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { errorMessage } from '@/lib/api';
import { auth, firebaseConfigured } from '@/lib/firebase';
import { useAuthStore } from '@/store/auth';
import { useTheme } from '@/theme';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const t = useTheme();
  const { loginMode, setLoginMode, refreshProfile } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const dealer = loginMode === 'DEALER';
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async ({ email, password }: Form) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const profile = await refreshProfile();
      // Separate dealer door: only approved dealers may enter through it.
      if (dealer && profile && profile.role !== 'DEALER') {
        const pending = profile.dealerStatus === 'PENDING';
        Alert.alert(
          pending ? 'Approval pending' : 'Not a dealer account',
          pending
            ? 'Your dealer application is still under review. You can shop as a customer meanwhile.'
            : 'This account is not registered as a dealer. Continue as a customer and apply from your profile.',
          [
            { text: 'Sign out', style: 'cancel', onPress: () => signOut(auth) },
            { text: 'Continue', onPress: () => setLoginMode('CUSTOMER') },
          ],
        );
      }
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <AuthHero
          dealer={dealer}
          title={dealer ? 'Dealer login' : 'Welcome back'}
          subtitle={dealer ? 'Wholesale prices & bulk ordering' : 'Sign in to continue to AquaNova'}
        />
        <Animated.View entering={FadeInDown.duration(450)} style={{ marginTop: -28, marginHorizontal: 20, gap: 16 }}>
          <View style={{ backgroundColor: t.surface, borderRadius: 24, padding: 20, gap: 16, borderWidth: t.isDark ? 1 : 0, borderColor: t.border, elevation: 4 }}>
            <Segmented
              value={loginMode}
              onChange={setLoginMode}
              options={[{ value: 'CUSTOMER', label: 'Customer' }, { value: 'DEALER', label: 'Dealer' }]}
            />
            {!firebaseConfigured && (
              <Text variant="small" color={t.warning}>Firebase keys are missing — copy mobile/.env.example to mobile/.env.</Text>
            )}
            <Controller control={control} name="email" render={({ field }) => (
              <Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email"
                value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.email?.message}
                icon={<Mail size={18} color={t.textSubtle} />} />
            )} />
            <Controller control={control} name="password" render={({ field }) => (
              <Input label="Password" placeholder="••••••••" secureTextEntry autoComplete="password"
                value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.password?.message}
                icon={<Lock size={18} color={t.textSubtle} />} />
            )} />
            <Link href="/forgot-password" style={{ alignSelf: 'flex-end' }}>
              <Text variant="small" color={t.primary} style={{ fontWeight: '700' }}>Forgot password?</Text>
            </Link>
            {error && <Text variant="small" color={t.danger}>{error}</Text>}
            <Button
              title={dealer ? 'Sign in as dealer' : 'Sign in'}
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
              icon={dealer ? <Store size={18} color="#fff" /> : <User size={18} color="#fff" />}
            />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Text muted>New to AquaNova?</Text>
            <Text color={t.primary} style={{ fontWeight: '700' }} onPress={() => router.push('/register')}>Create account</Text>
          </View>
          {dealer && (
            <Text variant="small" muted center>
              Want to become a dealer? Create a customer account, then apply from Profile → Become a dealer.
            </Text>
          )}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
