import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Bell, ChevronRight, Copy, Gift, LogOut, MapPin, Moon, Package, Pencil, Share2, Store, Sun, SunMoon, Wrench, type LucideIcon,
} from 'lucide-react-native';
import { Alert, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/Pressable';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useMyOrders } from '@/hooks/queries';
import { useAuthStore } from '@/store/auth';
import { useSettingsStore } from '@/store/settings';
import { useTheme } from '@/theme';

function Item({ icon: Icon, label, hint, onPress, danger }: { icon: LucideIcon; label: string; hint?: string; onPress: () => void; danger?: boolean }) {
  const t = useTheme();
  return (
    <ScalePressable onPress={onPress} scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 }}>
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: danger ? '#F43F5E18' : t.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={19} color={danger ? t.danger : t.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" color={danger ? t.danger : t.text}>{label}</Text>
        {hint && <Text variant="caption" muted>{hint}</Text>}
      </View>
      {!danger && <ChevronRight size={18} color={t.textSubtle} />}
    </ScalePressable>
  );
}

export default function Profile() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, logout } = useAuthStore();
  const { themeMode, setThemeMode } = useSettingsStore();
  const orders = useMyOrders();
  const delivered = orders.data?.filter((o) => o.status === 'DELIVERED').length ?? 0;
  const code = profile?.referralCode ?? '------';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: 70, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 68, height: 68, borderRadius: 24, backgroundColor: '#ffffff30', alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="display" color="#fff">{(profile?.name ?? '?').slice(0, 1).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="h1" color="#fff" numberOfLines={1}>{profile?.name}</Text>
            <Text variant="small" color="#ffffffcc" numberOfLines={1}>{profile?.email}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <View style={{ backgroundColor: '#ffffff30', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 }}>
                <Text variant="caption" color="#fff">{profile?.role === 'DEALER' ? `DEALER · ${profile.businessName ?? ''}` : profile?.role}</Text>
              </View>
            </View>
          </View>
          <ScalePressable onPress={() => router.push('/profile-edit')} style={{ padding: 10, borderRadius: 14, backgroundColor: '#ffffff26' }}>
            <Pencil size={18} color="#fff" />
          </ScalePressable>
        </View>
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: -44, gap: 16 }}>
        <Card style={{ flexDirection: 'row' }}>
          {[['Orders', orders.data?.length ?? 0], ['Delivered', delivered], ['Member since', profile?.createdAt ? new Date(profile.createdAt).getFullYear() : '—']].map(([l, v], i) => (
            <View key={String(l)} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderColor: t.border }}>
              <Text variant="h2" color={t.primary}>{String(v)}</Text>
              <Text variant="caption" muted>{l}</Text>
            </View>
          ))}
        </Card>

        {/* Referral */}
        <LinearGradient colors={['#F59E0B', '#EF4444']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 18, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Gift size={22} color="#fff" />
            <Text variant="h3" color="#fff" style={{ flex: 1 }}>Refer friends, get ₹250 off</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, backgroundColor: '#ffffff30', borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: '#fff' }}>
              <Text variant="h2" color="#fff" style={{ letterSpacing: 4 }}>{code}</Text>
            </View>
            <ScalePressable haptic onPress={() => Share.share({ message: `Get pure water at home! Use my AquaNova referral code ${code} when you sign up.` })}
              style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
              <Share2 size={20} color="#EF4444" />
            </ScalePressable>
          </View>
        </LinearGradient>

        <Card style={{ paddingVertical: 4 }}>
          <Item icon={Package} label="My orders" onPress={() => router.push('/orders')} />
          <Item icon={Wrench} label="Service requests" hint="Installation, repair, AMC" onPress={() => router.push('/service')} />
          <Item icon={MapPin} label="Saved addresses" onPress={() => router.push('/addresses')} />
          <Item icon={Bell} label="Notifications" onPress={() => router.push('/notifications')} />
          {profile?.role !== 'ADMIN' && (
            <Item icon={Store} label={profile?.role === 'DEALER' ? 'Dealer account' : 'Become a dealer'}
              hint={profile?.dealerStatus === 'PENDING' ? 'Application under review' : profile?.role === 'DEALER' ? 'Wholesale pricing active' : 'Unlock wholesale prices'}
              onPress={() => router.push('/dealer/apply')} />
          )}
        </Card>

        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SunMoon size={20} color={t.primary} />
            <Text variant="bodyStrong">Appearance</Text>
          </View>
          <Segmented value={themeMode} onChange={setThemeMode} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Auto' }]} />
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            {t.isDark ? <Moon size={14} color={t.textMuted} /> : <Sun size={14} color={t.textMuted} />}
            <Text variant="caption" muted>{t.isDark ? 'Dark mode is on' : 'Light mode is on'}</Text>
          </View>
        </Card>

        <Card style={{ paddingVertical: 4 }}>
          <Item icon={Copy} label="App version" hint="AquaNova 1.0.0" onPress={() => undefined} />
          <Item icon={LogOut} label="Sign out" danger onPress={() => Alert.alert('Sign out?', '', [{ text: 'Cancel' }, { text: 'Sign out', style: 'destructive', onPress: logout }])} />
        </Card>
        {profile?.role === 'DEALER' && <Badge label="Verified AquaNova dealer" tone="violet" />}
      </View>
    </ScrollView>
  );
}
