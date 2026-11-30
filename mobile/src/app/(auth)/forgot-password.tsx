import { sendPasswordResetEmail } from 'firebase/auth';
import { MailCheck, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { errorMessage } from '@/lib/api';
import { auth } from '@/lib/firebase';
import { useTheme } from '@/theme';

export default function ForgotPassword() {
  const t = useTheme();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header title="Reset password" />
      <Screen>
        {sent ? (
          <EmptyState icon={<MailCheck size={40} color={t.primary} />} title="Check your inbox" text={`We sent a reset link to ${email}.`} />
        ) : (
          <View style={{ gap: 16, marginTop: 8 }}>
            <Text muted>Enter your account email and we'll send you a link to reset your password.</Text>
            <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon={<Mail size={18} color={t.textSubtle} />} />
            {error && <Text variant="small" color={t.danger}>{error}</Text>}
            <Button title="Send reset link" loading={busy} disabled={!email.includes('@')} onPress={send} />
          </View>
        )}
      </Screen>
    </>
  );
}
