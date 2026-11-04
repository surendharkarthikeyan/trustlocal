import React from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';

import { OnboardingSlide } from '../types';

interface OnboardingItemViewProps {
  item: OnboardingSlide;
  width: number;
}

export function OnboardingItemView({ item, width }: OnboardingItemViewProps) {
  const { height: screenHeight } = Dimensions.get('window');
  // Dynamic illustration height suitable for varying screen sizes
  const illustrationHeight = Math.min(screenHeight * 0.42, 340);

  return (
    <View style={[styles.container, { width }]}>
      {/* Artwork illustration */}
      <View style={[styles.illustrationContainer, { height: illustrationHeight }]}>
        <Image
          source={item.image}
          style={styles.illustration}
          resizeMode="contain"
        />
      </View>

      {/* Text block */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  illustrationContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  illustration: {
    width: '90%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: 'PlusJakartaSans-ExtraBold',
    fontSize: 26,
    fontWeight: '800',
    color: '#0e1726',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 12,
  },
});

