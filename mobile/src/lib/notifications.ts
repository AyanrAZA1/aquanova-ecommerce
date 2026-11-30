import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { api } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Gets the native FCM token (needs a development build + google-services.json)
 * and stores it on the user's profile so the backend can push order updates.
 */
export async function registerForPushNotifications(): Promise<string | null> {
  try {
    if (Platform.OS === 'android') {
      // Android 13+: the channel must exist before asking, otherwise no permission prompt appears
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Orders & service updates',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: '#06B6D4',
      });
    }
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return null;

    const token = await Notifications.getDevicePushTokenAsync();
    const value = typeof token.data === 'string' ? token.data : JSON.stringify(token.data);
    await api.post('/users/fcm-token', { token: value });
    return value;
  } catch (e) {
    console.log('Push registration skipped:', (e as Error).message);
    return null;
  }
}
