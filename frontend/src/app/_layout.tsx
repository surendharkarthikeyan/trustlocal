import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import '@/global.css';
import { AnimatedSplashOverlay } from '@/splash_screen';
import { SplashContext } from '@/splash_screen/splash-context';

SplashScreen.preventAutoHideAsync().catch(() => {});

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function RootLayout() {
  const [splashKey, setSplashKey] = useState(0);
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydrationSnapshot,
  );
  const [fontsLoaded, fontError] = useFonts({
    'PlusJakartaSans-ExtraBold': require('@/assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  });

  const replay = () => {
    setSplashKey((k) => k + 1);
  };

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SplashContext.Provider value={{ replay }}>
      {(Platform.OS !== 'web' || hasHydrated) && (
        <AnimatedSplashOverlay key={splashKey} />
      )}
      <Stack screenOptions={{ headerShown: false }} />
    </SplashContext.Provider>
  );
}
