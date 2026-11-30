import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { categoryMeta } from './CategoryIcon';

/** Product photo (Cloudinary, cached by expo-image) with a branded gradient fallback. */
export function ProductImage({ uri, category, size, style, rounded = 18 }: {
  uri?: string | null; category?: string; size?: number; style?: StyleProp<ViewStyle>; rounded?: number;
}) {
  const meta = categoryMeta(category);
  const Icon = meta.icon;
  const box: StyleProp<ViewStyle> = [{ width: size ?? '100%', aspectRatio: 1, borderRadius: rounded, overflow: 'hidden' }, style];
  if (!uri) {
    return (
      <LinearGradient colors={meta.tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[box, { alignItems: 'center', justifyContent: 'center' }]}>
        <Icon size={(size ?? 140) * 0.32} color="#0F172A55" strokeWidth={1.5} />
      </LinearGradient>
    );
  }
  return (
    <View style={[box, { backgroundColor: '#FFFFFF' }]}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={250} cachePolicy="memory-disk" />
    </View>
  );
}
