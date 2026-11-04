import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OnboardingScreen } from '@/onboarding_screen';
import { useSplash } from '@/splash_screen/splash-context';

export default function AppEntry() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const { replay } = useSplash();

  if (!hasCompletedOnboarding) {
    return (
      <OnboardingScreen
        onComplete={() => setHasCompletedOnboarding(true)}
        onSkip={() => setHasCompletedOnboarding(true)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.badge}>TrustLocal App</Text>
        <Text style={styles.title}>Welcome to TrustLocal</Text>
        <Text style={styles.subtitle}>
          Onboarding complete! You can replay the onboarding flow or splash animation anytime.
        </Text>

        <View style={styles.buttonGroup}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => setHasCompletedOnboarding(false)}
          >
            <Text style={styles.primaryButtonText}>Replay Onboarding</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={replay}
          >
            <Text style={styles.secondaryButtonText}>Replay Splash Animation</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  badge: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563eb',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0e1726',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  buttonGroup: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '600',
  },
});
