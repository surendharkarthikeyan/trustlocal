import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { OnboardingSlide } from '../types';

interface OnboardingItemViewProps {
  item: OnboardingSlide;
  width: number;
  height: number;
  active: boolean;
}

export function OnboardingItemView({ item, width, height, active }: OnboardingItemViewProps) {
  const [entrance] = useState(() => new Animated.Value(0));
  const illustrationHeight = Math.min(height * 0.46, 340);

  useEffect(() => {
    if (!active) {
      return;
    }

    entrance.setValue(0);
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();

    return () => animation.stop();
  }, [active, entrance]);

  const illustrationAnimatedStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
      {
        scale: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [0.96, 1],
        }),
      },
    ],
  };
  const textAnimatedStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
    ],
  };

  return (
    <View style={[styles.container, { width, height }]}>
      <View style={[styles.illustrationContainer, { height: illustrationHeight }]}>
        <Animated.View style={[styles.illustration, illustrationAnimatedStyle]}>
          <Image source={item.image} style={styles.image} resizeMode="contain" />
        </Animated.View>
      </View>

      <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </Animated.View>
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
    marginBottom: 18,
  },
  illustration: {
    width: '90%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: 'PlusJakartaSans-ExtraBold',
    fontSize: 24,
    fontWeight: '800',
    color: '#0e1726',
    textAlign: 'center',
    lineHeight: 31,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 12,
  },
});
