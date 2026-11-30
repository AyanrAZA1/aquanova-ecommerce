import { useState } from 'react';
import { View } from 'react-native';
import { toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Header, Screen } from '@/components/ui/Screen';
import { api, errorMessage } from '@/lib/api';
import type { UserProfile } from '@/lib/types';
import { useAuthStore } from '@/store/auth';
import { router } from 'expo-router';

export default function ProfileEdit() {
  const { profile, setProfile } = useAuthStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const { data } = await api.put<UserProfile>('/users/profile', { name, phone });
      setProfile(data);
      toast('Profile updated');
      router.back();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Header title="Edit profile" />
      <Screen footer={<Button title="Save changes" loading={busy} onPress={save} />}>
        <View style={{ gap: 14 }}>
          <Input label="Full name" value={name} onChangeText={setName} />
          <Input label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
          <Input label="Email" value={profile?.email} editable={false} />
        </View>
      </Screen>
    </>
  );
}
