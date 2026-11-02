import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { createContext, useContext, useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync().catch(() => {});

export const SplashContext = createContext<{ replay: () => void }>({
  replay: () => {},
});

export function useSplash() {
  return useContext(SplashContext);
}

export default function RootLayout() {
  const [splashKey, setSplashKey] = useState(0);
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
      <AnimatedSplashOverlay key={splashKey} />
      <Stack screenOptions={{ headerShown: false }} />
    </SplashContext.Provider>
  );
}
