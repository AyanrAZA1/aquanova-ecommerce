import { Image } from 'expo-image';
import { X } from 'lucide-react-native';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Full-screen image viewer with pinch-to-zoom, pan and double-tap zoom. */
export function Lightbox({ uri, visible, onClose }: { uri?: string | null; visible: boolean; onClose: () => void }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);
  const saved = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);

  const reset = () => {
    'worklet';
    scale.value = withSpring(1);
    saved.value = 1;
    tx.value = withSpring(0);
    ty.value = withSpring(0);
    sx.value = 0;
    sy.value = 0;
  };

  const pinch = Gesture.Pinch()
    .onUpdate((e) => { scale.value = Math.max(1, Math.min(saved.value * e.scale, 5)); })
    .onEnd(() => { saved.value = scale.value; if (scale.value <= 1.01) reset(); });
  const pan = Gesture.Pan()
    .onUpdate((e) => { if (saved.value > 1) { tx.value = sx.value + e.translationX; ty.value = sy.value + e.translationY; } })
    .onEnd(() => { sx.value = tx.value; sy.value = ty.value; });
  const doubleTap = Gesture.Tap().numberOfTaps(2).onEnd(() => {
    if (saved.value > 1) reset();
    else { scale.value = withSpring(2.5); saved.value = 2.5; }
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center' }}>
        <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
          <Animated.View style={[{ width, height: width }, style]}>
            {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="contain" /> : <View />}
          </Animated.View>
        </GestureDetector>
        <Pressable onPress={() => { reset(); onClose(); }}
          style={{ position: 'absolute', top: insets.top + 12, right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: '#ffffff22', alignItems: 'center', justifyContent: 'center' }}>
          <X color="#fff" size={22} />
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  );
}
