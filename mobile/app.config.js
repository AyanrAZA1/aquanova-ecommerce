// Expo config. google-services.json (from Firebase console) enables FCM push on Android.
// It is optional so the app can still be bundled before Firebase is set up.
const fs = require('fs');
const hasGoogleServices = fs.existsSync('./google-services.json');

module.exports = {
  expo: {
    name: 'AquaNova',
    slug: 'aquanova',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'aquanova',
    userInterfaceStyle: 'automatic',
    android: {
      package: 'com.aquanova.app',
      ...(hasGoogleServices ? { googleServicesFile: './google-services.json' } : {}),
      adaptiveIcon: {
        backgroundColor: '#0B1220',
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundImage: './assets/images/android-icon-background.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS'],
      predictiveBackGestureEnabled: false,
    },
    plugins: [
      'expo-router',
      ['expo-splash-screen', { backgroundColor: '#0B1220', image: './assets/images/splash-icon.png', imageWidth: 96 }],
      ['expo-notifications', { color: '#06B6D4', defaultChannel: 'orders' }],
      ['expo-location', { locationWhenInUsePermission: 'AquaNova uses your location to fill your delivery address.' }],
    ],
    experiments: { typedRoutes: false, reactCompiler: true },
  },
};
