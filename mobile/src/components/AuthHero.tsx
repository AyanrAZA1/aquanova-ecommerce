import { LinearGradient } from 'expo-linear-gradient';
import { Droplets } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';

export function AuthHero({ title, subtitle, dealer }: { title: string; subtitle: string; dealer?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={dealer ? ['#7C3AED', '#C026D3'] : ['#06B6D4', '#2563EB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingTop: insets.top + 28, paddingBottom: 56, paddingHorizontal: 24, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}
    >
      <View style={{ position: 'absolute', right: -40, top: -20, width: 180, height: 180, borderRadius: 90, backgroundColor: '#ffffff14' }} />
      <View style={{ position: 'absolute', right: 40, bottom: -30, width: 110, height: 110, borderRadius: 55, backgroundColor: '#ffffff10' }} />
      <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: '#ffffff26', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
        <Droplets color="#fff" size={26} />
      </View>
      <Text variant="display" color="#fff">{title}</Text>
      <Text color="#ffffffd0" style={{ marginTop: 6 }}>{subtitle}</Text>
    </LinearGradient>
  );
}
