import { Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { api, errorMessage } from '@/lib/api';
import type { UserProfile } from '@/lib/types';
import { useAuthStore } from '@/store/auth';
import { useTheme } from '@/theme';

/** Shown if a Firebase account exists but its Firestore profile doesn't (e.g. sign-up interrupted). */
export default function CompleteProfile() {
  const t = useTheme();
  const { user, setProfile, logout } = useAuthStore();
  const [name, setName] = useState(user?.displayName ?? '');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post<UserProfile>('/auth/register', { name, phone });
      setProfile(data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header title="Complete your profile" back={false} right={<Text color={t.primary} onPress={logout}>Sign out</Text>} />
      <Screen>
        <View style={{ gap: 16 }}>
          <Text muted>Just a couple of details to finish setting up {user?.email}.</Text>
          <Input label="Full name" value={name} onChangeText={setName} icon={<User size={18} color={t.textSubtle} />} />
          <Input label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} icon={<Phone size={18} color={t.textSubtle} />} />
          {error && <Text variant="small" color={t.danger}>{error}</Text>}
          <Button title="Continue" loading={busy} disabled={name.trim().length < 2} onPress={save} />
        </View>
      </Screen>
    </>
  );
}
