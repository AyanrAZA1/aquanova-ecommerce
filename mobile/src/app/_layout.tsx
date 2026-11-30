import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ToastHost } from '@/components/Toast';
import { registerForPushNotifications } from '@/lib/notifications';
import { startAuthListener, useAuthStore } from '@/store/auth';
import { useSettingsStore } from '@/store/settings';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();
startAuthListener();

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function RootNavigator() {
  const t = useTheme();
  const status = useAuthStore((s) => s.status);
  const onboardingDone = useSettingsStore((s) => s.onboardingDone);
  const ready = status === 'ready';

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync();
    if (ready) registerForPushNotifications();
  }, [status, ready]);

  if (status === 'loading') return null;

  const nav = t.isDark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: t.bg, card: t.surface, primary: t.primary, text: t.text, border: t.border } }}>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: t.bg } }}>
        {/* Route groups are only reachable when their guard is true - Expo Router redirects automatically */}
        <Stack.Protected guard={!onboardingDone}>
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={onboardingDone && status === 'signedOut'}>
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={status === 'needsProfile'}>
          <Stack.Screen name="complete-profile" />
        </Stack.Protected>
        <Stack.Protected guard={ready}>
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="product/[id]" />
          <Stack.Screen name="checkout" />
          <Stack.Screen name="payment" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="order-success" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="order/[id]" />
          <Stack.Screen name="addresses/index" />
          <Stack.Screen name="addresses/edit" />
          <Stack.Screen name="service/index" />
          <Stack.Screen name="service/book" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="profile-edit" />
          <Stack.Screen name="dealer/apply" />
        </Stack.Protected>
      </Stack>
      <ToastHost />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <RootNavigator />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
