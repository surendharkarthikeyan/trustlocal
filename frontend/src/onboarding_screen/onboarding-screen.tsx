import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { OnboardingBackground } from './components/onboarding-background';
import { OnboardingItemView } from './components/onboarding-item-view';
import { PaginationDots } from './components/pagination-dots';
import { OnboardingScreenProps, OnboardingSlide } from './types';

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-1',
    title: 'Find Trusted\nProfessionals Near You',
    subtitle: 'Skilled, verified and reliable experts for your home and business.',
    image: require('@/assets/onboarding/onboarding_art_1.png'),
  },
  {
    id: 'slide-2',
    title: 'Compare Options\n& Transparent Pricing',
    subtitle: 'View profiles, ratings and basic quotes before you book.',
    image: require('@/assets/onboarding/onboarding_art_2.png'),
  },
  {
    id: 'slide-3',
    title: 'Book with Confidence',
    subtitle: 'Chat directly, discuss your needs and confirm your booking easily.',
    image: require('@/assets/onboarding/onboarding_art_3.png'),
  },
];

export function OnboardingScreen({ onComplete, onSkip }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [pagerHeight, setPagerHeight] = useState(0);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const currentIndexRef = useRef(0);
  const { width: screenWidth } = viewport;

  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;

  const handleLayout = (width: number, height: number) => {
    setViewport((current) =>
      current.width === width && current.height === height ? current : { width, height },
    );
  };

  useEffect(() => {
    flatListRef.current?.scrollToOffset({
      offset: currentIndexRef.current * screenWidth,
      animated: false,
    });
  }, [screenWidth]);

  const handleNext = () => {
    if (currentIndexRef.current < ONBOARDING_SLIDES.length - 1) {
      const nextIndex = currentIndexRef.current + 1;
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToOffset({
        offset: nextIndex * screenWidth,
        animated: true,
      });
    } else {
      onComplete?.();
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onComplete?.();
    }
  };

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.max(
      0,
      Math.min(ONBOARDING_SLIDES.length - 1, Math.round(offsetX / screenWidth)),
    );
    if (index !== currentIndexRef.current) {
      currentIndexRef.current = index;
      setCurrentIndex(index);
    }
  };

  return (
    <View style={styles.container}>
      <OnboardingBackground />

      <SafeAreaView
        style={styles.safeArea}
        onLayout={({ nativeEvent: { layout } }) => handleLayout(layout.width, layout.height)}
      >
        <View style={styles.headerBar}>
          <View style={styles.headerSpacer} />
          {!isLastSlide ? (
            <Pressable
              onPress={handleSkip}
              hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
              style={({ pressed }) => [styles.skipButton, pressed && styles.skipButtonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        <FlatList
          ref={flatListRef}
          data={ONBOARDING_SLIDES}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          decelerationRate="fast"
          onMomentumScrollEnd={handleMomentumScrollEnd}
          renderItem={({ item }) => (
            <OnboardingItemView
              item={item}
              width={screenWidth}
              height={pagerHeight}
              active={screenWidth > 0 && item.id === ONBOARDING_SLIDES[currentIndex].id}
            />
          )}
          style={styles.pagerList}
          onLayout={({ nativeEvent: { layout } }) => {
            setPagerHeight((current) => (current === layout.height ? current : layout.height));
          }}
          getItemLayout={(_, index) => ({
            length: screenWidth,
            offset: screenWidth * index,
            index,
          })}
        />

        <View style={styles.bottomBar}>
          {!isLastSlide ? (
            <View style={styles.navRow}>
              <View style={styles.dotsWrapper}>
                <PaginationDots
                  total={ONBOARDING_SLIDES.length}
                  activeIndex={currentIndex}
                  align="flex-start"
                />
              </View>

              <Pressable
                onPress={handleNext}
                style={({ pressed }) => [styles.arrowButton, pressed && styles.buttonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Next slide"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M5 12H19M13 6L19 12L13 18"
                    stroke="#ffffff"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </Pressable>
            </View>
          ) : (
            <View style={styles.finalActionColumn}>
              <Pressable
                onPress={handleNext}
                style={({ pressed }) => [styles.getStartedButton, pressed && styles.buttonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Get Started"
              >
                <Text style={styles.getStartedText}>Get Started</Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e7ecfd',
  },
  safeArea: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    minHeight: 44,
  },
  headerSpacer: {
    width: 48,
    height: 24,
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipButtonPressed: {
    opacity: 0.6,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  pagerList: {
    flex: 1,
  },
  bottomBar: {
    paddingHorizontal: 28,
    paddingBottom: 24,
    paddingTop: 8,
    minHeight: 96,
    justifyContent: 'center',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dotsWrapper: {
    flex: 1,
  },
  arrowButton: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  finalActionColumn: {
    width: '100%',
    alignItems: 'center',
  },
  getStartedButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  getStartedText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
});
