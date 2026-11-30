import { LinearGradient } from 'expo-linear-gradient';
import { Droplets, ShieldCheck, Truck, Wrench } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useSettingsStore } from '@/store/settings';

const slides = [
  { icon: Droplets, title: 'Pure water,\ndelivered home', text: '60+ RO, UV & UF purifiers, dispensers, pumps and genuine spares.', colors: ['#06B6D4', '#2563EB'] as const },
  { icon: Wrench, title: 'Book a technician\nin seconds', text: 'Installation, repair, filter change & AMC — tracked live in the app.', colors: ['#0EA5E9', '#7C3AED'] as const },
  { icon: Truck, title: 'Wholesale prices\nfor dealers', text: 'Registered dealers get dedicated pricing and bulk ordering.', colors: ['#7C3AED', '#C026D3'] as const },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const finish = useSettingsStore((s) => s.finishOnboarding);
  const slide = slides[index];

  return (
    <LinearGradient colors={slide.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ShieldCheck color="#fff" size={20} />
          <Text variant="h3" color="#fff">AquaNova</Text>
        </View>
        <Text variant="bodyStrong" color="#ffffffcc" onPress={finish}>Skip</Text>
      </View>
      <FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: i }) => {
          const Icon = item.icon;
          return (
            <View style={{ width, flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
              {i === index && (
                <>
                  <Animated.View entering={ZoomIn.springify().damping(14)} style={{ width: 132, height: 132, borderRadius: 44, backgroundColor: '#ffffff26', alignItems: 'center', justifyContent: 'center', marginBottom: 40 }}>
                    <View style={{ width: 96, height: 96, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={46} color={item.colors[1]} />
                    </View>
                  </Animated.View>
                  <Animated.View entering={FadeInDown.delay(120).duration(500)}>
                    <Text variant="display" color="#fff" style={{ fontSize: 36, lineHeight: 42 }}>{item.title}</Text>
                  </Animated.View>
                  <Animated.View entering={FadeInDown.delay(220).duration(500)}>
                    <Text color="#ffffffd0" style={{ marginTop: 14, fontSize: 16, lineHeight: 24 }}>{item.text}</Text>
                  </Animated.View>
                </>
              )}
            </View>
          );
        }}
      />
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24, gap: 24 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {slides.map((_, i) => (
            <View key={i} style={{ height: 6, borderRadius: 3, width: i === index ? 28 : 6, backgroundColor: i === index ? '#fff' : '#ffffff66' }} />
          ))}
        </View>
        <Button
          title={index === slides.length - 1 ? 'Get started' : 'Next'}
          variant="outline"
          style={{ backgroundColor: '#fff', borderWidth: 0 }}
          onPress={() => (index === slides.length - 1 ? finish() : list.current?.scrollToIndex({ index: index + 1 }))}
        />
      </View>
    </LinearGradient>
  );
}
