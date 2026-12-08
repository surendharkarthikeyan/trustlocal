/**
 * AnimatedSplashOverlay
 *
 * Exact reproduction of TrustLocal Splash Animation
 * (assets/template/TrustLocal Splash Animation.html)
 *
 * Key features:
 * - Water droplet impact & pond ripples:
 *   1. Pin drops from -240px and impacts surface at t=920ms, squashing (scaleX=1.08, scaleY=0.88)
 *      with transformOrigin anchored at the pin tip (470px, 589px).
 *   2. Impact creates Ripple 1 at (470, 598) expanding outward like a water droplet in a pond.
 *   3. Pin bounces back up (-18px) stretching tall (scaleX=0.97, scaleY=1.05) at t=1120ms.
 *   4. Secondary landing creates Ripple 2 at (470, 598).
 *   5. Pin settles smoothly to rest (scaleX=1, scaleY=1).
 * - Exact vector reproduction of TrustLocal logo (pin, inner white house, inner blue house from logo.png).
 * - Matching light, particle, shine, and wordmark effects from the template.
 * - GPU hardware-accelerated at 60fps with native driver.
 */

import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewProps,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Path,
  ClipPath,
  Circle,
  Ellipse,
  Rect,
  G,
  Text as SvgText,
} from 'react-native-svg';

// ─── SVG Viewport ─────────────────────────────────────────────────────────────
const VW = 941;
const VH = 1672;

// ─── Animated SVG Element (pin shine only; all other layers use native driver) ─
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const useNativeDriver = Platform.OS !== 'web';

type SplashLayerProps = {
  className: string;
  style: React.ComponentProps<typeof Animated.View>['style'];
  children?: React.ReactNode;
  pointerEvents?: ViewProps['pointerEvents'];
};

function WebLayer({ className, children, pointerEvents }: Pick<SplashLayerProps, 'className' | 'children' | 'pointerEvents'>) {
  return React.createElement(
    'div',
    {
      className,
      style: pointerEvents === 'none' ? { pointerEvents: 'none' } : undefined,
    },
    children,
  );
}

function SplashLayer({ className, style, children, pointerEvents }: SplashLayerProps) {
  if (Platform.OS === 'web') {
    return <WebLayer className={className} pointerEvents={pointerEvents}>{children}</WebLayer>;
  }

  return (
    <Animated.View style={style} pointerEvents={pointerEvents}>
      {children}
    </Animated.View>
  );
}

function createMotes() {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  return Array.from({ length: 18 }, (_, index) => {
    const delay = 0.3 + random() * 1.2;
    const duration = 1.4 + random() * 0.9;

    return {
      cx: Math.round(50 + random() * 840),
      cy: Math.round(620 + random() * 620),
      radius: Number((5 + random() * 9).toFixed(1)),
      delay,
      duration: Math.min(duration, 2.9 - delay),
      fill: index % 3 ? 'url(#moteGrad)' : '#ffe2a8',
      fillOpacity: index % 3 ? 1 : 0.55,
    };
  });
}

const MOTES = createMotes();

function WebSplashOverlay() {
  return (
    <WebLayer className="trust-splash-overlay">
      <WebLayer className="trust-splash-background">
        <Image
          source={require('@/assets/splash_screen.png')}
          style={styles.fullscreen}
          resizeMode="cover"
        />
      </WebLayer>
      <Svg
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="webSunGrad" cx={590} cy={1100} r={300} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#ffe3a8" stopOpacity={0.9} />
            <Stop offset="0.45" stopColor="#ffb98a" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#ffb98a" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="webHaloGrad" cx={470} cy={455} r={210} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
            <Stop offset="0.5" stopColor="#dfe4ff" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="webSweepGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="0.5" stopColor="#ffffff" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="webPinGrad" gradientUnits="userSpaceOnUse" x1={357} y1={330} x2={580} y2={590}>
            <Stop offset="0" stopColor="#2f8bff" />
            <Stop offset="1" stopColor="#5a34f0" />
          </LinearGradient>
          <LinearGradient id="webShineGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="0.5" stopColor="#ffffff" stopOpacity={0.6} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="webHouseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor="#3365fb" />
            <Stop offset="1" stopColor="#4a3ffc" />
          </LinearGradient>
          <LinearGradient id="webLocalGrad" x1={479} y1={0} x2={686} y2={0} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#3a7ff5" />
            <Stop offset="1" stopColor="#4a3ff0" />
          </LinearGradient>
          <RadialGradient id="webMoteGrad" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={1} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>
          <ClipPath id="webPinClip">
            <Path d="M470 589 L391.9 514.9 A113.5 113.5 0 1 1 548.1 514.9 Z" />
          </ClipPath>
          <ClipPath id="webSkyClip">
            <Rect x={0} y={0} width={VW} height={VH} />
          </ClipPath>
        </Defs>

        <Circle id="trust-web-sun" cx={590} cy={1100} r={300} fill="url(#webSunGrad)" />
        <G clipPath="url(#webSkyClip)">
          <Rect
            id="trust-web-sweep"
            x={0}
            y={-200}
            width={190}
            height={VH + 400}
            fill="url(#webSweepGrad)"
            transform="skewX(-22)"
          />
        </G>
        {MOTES.map((mote, index) => (
          <Circle
            key={index}
            id={`trust-web-mote-${index}`}
            cx={mote.cx}
            cy={mote.cy}
            r={mote.radius}
            fill={mote.fill}
            fillOpacity={mote.fillOpacity}
          />
        ))}
        <Circle id="trust-web-halo" cx={470} cy={455} r={210} fill="url(#webHaloGrad)" />
        <Ellipse id="trust-web-ripple-one" cx={470} cy={598} rx={60} ry={16} />
        <Ellipse id="trust-web-ripple-two" cx={470} cy={598} rx={60} ry={16} />

        <G id="trust-web-pin">
          <Path
            d="M470 589 L391.9 514.9 A113.5 113.5 0 1 1 548.1 514.9 Z"
            fill="url(#webPinGrad)"
            stroke="url(#webPinGrad)"
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <G clipPath="url(#webPinClip)">
            <Rect
              id="trust-web-shine"
              x={330}
              y={300}
              width={70}
              height={320}
              fill="url(#webShineGrad)"
              transform="skewX(-20)"
            />
          </G>
          <G transform="translate(470 443)">
            <G id="trust-web-inner">
              <Path
                d="M -0.9 -64.4 C -2.6 -64.1 -4.9 -63.2 -6.4 -62.2 C -7.7 -61.3 -11.9 -57.8 -22.9 -48.3 C -26.7 -45.1 -33.2 -39.5 -37.4 -35.8 C -53.1 -22.4 -54.0 -21.5 -56.2 -18.1 C -65.0 -4.7 -64.6 18.2 -55.4 34.3 C -52.3 39.7 -49.4 43.5 -45.0 47.9 C -36.0 57.0 -25.4 62.0 -10.6 64.3 C -7.6 64.7 -6.2 64.8 -0.0 64.8 C 6.5 64.8 7.3 64.8 10.9 64.2 C 25.9 61.7 36.7 56.4 46.4 46.7 C 53.4 39.7 58.0 32.3 61.0 23.1 C 65.0 10.9 64.6 -3.6 59.8 -13.8 C 58.3 -17.1 56.4 -19.8 53.2 -23.0 L 50.3 -26.0 50.2 -33.7 C 50.1 -42.3 50.1 -42.1 48.5 -43.8 C 47.0 -45.2 45.9 -45.5 42.5 -45.5 C 39.1 -45.5 38.4 -45.3 36.7 -43.7 C 35.6 -42.7 34.8 -41.1 34.8 -39.7 C 34.8 -39.0 35.3 -38.6 24.0 -48.8 C 10.4 -61.1 9.2 -62.1 6.8 -63.3 C 4.6 -64.4 1.4 -64.8 -0.9 -64.4 Z"
                fill="#ffffff"
              />
            </G>
            <G id="trust-web-house">
              <Path
                d="M -1.0 -27.6 C -1.5 -27.3 -2.9 -26.2 -4.2 -25.1 C -5.6 -24.0 -8.1 -21.9 -9.8 -20.5 C -11.5 -19.1 -14.0 -17.1 -15.3 -16.0 C -16.6 -14.9 -20.4 -11.8 -23.7 -9.1 C -27.0 -6.4 -30.4 -3.7 -31.2 -3.0 C -33.3 -1.3 -33.6 -0.5 -32.9 1.0 C -32.3 2.1 -30.8 2.5 -28.2 2.4 L -26.0 2.2 -26.0 16.2 C -25.9 29.1 -25.9 30.3 -25.5 31.0 C -24.6 32.6 -24.3 32.6 -15.8 32.6 L -8.2 32.6 -7.6 31.9 L -7.0 31.3 -7.0 24.4 C -7.0 16.8 -7.0 16.7 -5.5 15.8 C -4.8 15.4 -4.1 15.3 -0.4 15.2 C 4.8 15.1 5.6 15.2 6.7 16.1 L 7.5 16.8 7.7 24.0 C 7.8 31.2 7.8 31.3 8.3 31.8 C 8.9 32.4 8.9 32.4 16.5 32.4 C 23.9 32.4 24.2 32.4 24.9 31.9 C 26.5 30.7 26.4 31.2 26.4 15.8 L 26.4 2.0 29.2 2.0 C 32.3 2.0 33.1 1.7 33.6 0.5 C 34.3 -1.1 33.8 -1.7 27.1 -7.3 C 24.3 -9.8 9.7 -22.3 6.8 -24.8 C 3.2 -27.9 2.8 -28.1 1.2 -28.1 C 0.2 -28.1 -0.4 -28.0 -1.0 -27.6 Z"
                fill="url(#webHouseGrad)"
              />
            </G>
          </G>
        </G>
      </Svg>

      <Svg
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="webLocalGrad" x1={472} y1={0} x2={679} y2={0} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#3a7ff5" />
            <Stop offset="1" stopColor="#4a3ff0" />
          </LinearGradient>
        </Defs>
        <SvgText
          id="trust-web-word-first"
          x={468}
          y={676}
          textAnchor="end"
          fontSize={80}
          fontWeight={800}
          fontFamily="PlusJakartaSans-ExtraBold"
          fill="#0b0d3b"
        >
          Trust
        </SvgText>
        <SvgText
          id="trust-web-word-second"
          x={472}
          y={676}
          textAnchor="start"
          fontSize={80}
          fontWeight={800}
          fontFamily="PlusJakartaSans-ExtraBold"
          fill="url(#webLocalGrad)"
        >
          Local
        </SvgText>
      </Svg>
    </WebLayer>
  );
}

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const svgScale = Math.max(screenWidth / VW, screenHeight / VH);
  const boxW = VW * svgScale;
  const boxH = VH * svgScale;

  // ── Native-driven values (GPU hardware accelerated at 60fps) ────────────────
  const bgScale = useRef(new Animated.Value(1.04)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;

  // Pin translation, squash & bounce on Animated.View (NATIVE DRIVER)
  const pinY = useRef(new Animated.Value(-240)).current;
  const pinOpacity = useRef(new Animated.Value(0)).current;
  const pinScaleX = useRef(new Animated.Value(0.75)).current;
  const pinScaleY = useRef(new Animated.Value(0.75)).current;

  // Typography word rise (NATIVE DRIVER)
  const trustY = useRef(new Animated.Value(34)).current;
  const trustOpacity = useRef(new Animated.Value(0)).current;
  const localY = useRef(new Animated.Value(34)).current;
  const localOpacity = useRef(new Animated.Value(0)).current;

  // Ambient light, motes, ripples & inner pops (NATIVE DRIVER via static SVG layers)
  const sunOpacity = useRef(new Animated.Value(0)).current;
  const sweepX = useRef(new Animated.Value(-200)).current;
  const sweepOpacity = useRef(new Animated.Value(0)).current;
  const haloScale = useRef(new Animated.Value(0.5)).current;
  const haloOpacity = useRef(new Animated.Value(0)).current;
  const moteProgress = useRef(MOTES.map(() => new Animated.Value(0))).current;

  // Ground ripples (NATIVE DRIVER)
  const rip1R = useRef(new Animated.Value(0.15)).current;
  const rip1Opacity = useRef(new Animated.Value(0)).current;
  const rip2R = useRef(new Animated.Value(0.15)).current;
  const rip2Opacity = useRef(new Animated.Value(0)).current;

  // Pop-ins for inner logo layers (NATIVE DRIVER)
  const innerScale = useRef(new Animated.Value(0.3)).current;
  const innerOpacity = useRef(new Animated.Value(0)).current;
  const houseScale = useRef(new Animated.Value(0.3)).current;
  const houseOpacity = useRef(new Animated.Value(0)).current;

  // Pin shine (tiny clipped SVG rect, runs only 1900ms-2800ms)
  const shineX = useRef(new Animated.Value(0)).current;
  const shineOpacity = useRef(new Animated.Value(0)).current;

  const hideNativeSplash = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch {
      // Ignored if already hidden
    }
  }, []);

  useEffect(() => {
    void hideNativeSplash();
  }, [hideNativeSplash]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const timer = setTimeout(() => setVisible(false), 4050);
      return () => clearTimeout(timer);
    }

    // 1. Background zoom out (0ms to 3000ms) [NATIVE]
    const bgAnim = Animated.timing(bgScale, {
      toValue: 1.0,
      duration: 3000,
      easing: Easing.bezier(0.22, 0.61, 0.36, 1),
      useNativeDriver,
    });

    const sunAnim = Animated.sequence([
      Animated.timing(sunOpacity, {
        toValue: 0.7,
        duration: 1350,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(sunOpacity, {
        toValue: 0,
        duration: 1650,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver,
      }),
    ]);

    const sweepAnim = Animated.parallel([
      Animated.timing(sweepX, {
        toValue: 1700,
        duration: 1300,
        delay: 700,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver,
      }),
      Animated.sequence([
        Animated.delay(700),
        Animated.timing(sweepOpacity, {
          toValue: 1,
          duration: 325,
          easing: Easing.linear,
          useNativeDriver,
        }),
        Animated.timing(sweepOpacity, {
          toValue: 1,
          duration: 650,
          easing: Easing.linear,
          useNativeDriver,
        }),
        Animated.timing(sweepOpacity, {
          toValue: 0,
          duration: 325,
          easing: Easing.linear,
          useNativeDriver,
        }),
      ]),
    ]);

    const haloAnim = Animated.parallel([
      Animated.sequence([
        Animated.delay(450),
        Animated.timing(haloScale, {
          toValue: 1.25,
          duration: 1900,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
      ]),
      Animated.sequence([
        Animated.delay(450),
        Animated.timing(haloOpacity, {
          toValue: 0.95,
          duration: 665,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(haloOpacity, {
          toValue: 0,
          duration: 1235,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
      ]),
    ]);

    const moteAnimations = MOTES.map((mote, index) =>
      Animated.timing(moteProgress[index], {
        toValue: 1,
        duration: mote.duration * 1000,
        delay: mote.delay * 1000,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
    );

    // 2. Pin fade-in (delay 500ms, duration 300ms) [NATIVE]
    const pinFadeAnim = Animated.timing(pinOpacity, {
      toValue: 1,
      duration: 300,
      delay: 500,
      easing: Easing.out(Easing.quad),
      useNativeDriver,
    });

    // 3. Pin drop, squash, bounce & settle (delay 500ms, duration 1000ms) [NATIVE]
    const pinDropAnim = Animated.sequence([
      Animated.delay(500),
      // Drop from -240px to surface (0px) at t = 920ms (420ms duration)
      Animated.timing(pinY, {
        toValue: 0,
        duration: 420,
        easing: Easing.bezier(0.55, 0, 0.85, 0.45),
        useNativeDriver,
      }),
      // Bounce upward to -18px at t = 1120ms (200ms duration)
      Animated.timing(pinY, {
        toValue: -18,
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      // Land back on surface at t = 1300ms (180ms duration)
      Animated.timing(pinY, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.quad),
        useNativeDriver,
      }),
      // Settle
      Animated.timing(pinY, {
        toValue: 0,
        duration: 200,
        easing: Easing.linear,
        useNativeDriver,
      }),
    ]);

    // Pin scaleX squash & stretch [NATIVE]
    const pinScaleXAnim = Animated.sequence([
      Animated.delay(500),
      Animated.timing(pinScaleX, {
        toValue: 1.08, // Squash outward on impact
        duration: 420,
        easing: Easing.bezier(0.55, 0, 0.85, 0.45),
        useNativeDriver,
      }),
      Animated.timing(pinScaleX, {
        toValue: 0.97, // Stretch inward on rebound
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(pinScaleX, {
        toValue: 1.03,
        duration: 180,
        easing: Easing.in(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(pinScaleX, {
        toValue: 1.0,
        duration: 200,
        easing: Easing.linear,
        useNativeDriver,
      }),
    ]);

    // Pin scaleY squash & stretch [NATIVE]
    const pinScaleYAnim = Animated.sequence([
      Animated.delay(500),
      Animated.timing(pinScaleY, {
        toValue: 0.88, // Compress downward on impact
        duration: 420,
        easing: Easing.bezier(0.55, 0, 0.85, 0.45),
        useNativeDriver,
      }),
      Animated.timing(pinScaleY, {
        toValue: 1.05, // Stretch tall on rebound
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(pinScaleY, {
        toValue: 0.97,
        duration: 180,
        easing: Easing.in(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(pinScaleY, {
        toValue: 1.0,
        duration: 200,
        easing: Easing.linear,
        useNativeDriver,
      }),
    ]);

    // 4. Pond Ripples (expanding from point of impact at 470, 598) [NATIVE]
    // Ripple 1: triggered at 920ms exactly when the pin hits the surface
    const rip1Anim = Animated.parallel([
      Animated.timing(rip1R, {
        toValue: 2.6,
        duration: 1000,
        delay: 920,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      Animated.sequence([
        Animated.delay(920),
        Animated.timing(rip1Opacity, { toValue: 0.55, duration: 40, useNativeDriver }),
        Animated.timing(rip1Opacity, { toValue: 0, duration: 960, easing: Easing.out(Easing.quad), useNativeDriver }),
      ]),
    ]);

    // Ripple 2: triggered at 1100ms when the pin bounces and lands again
    const rip2Anim = Animated.parallel([
      Animated.timing(rip2R, {
        toValue: 2.6,
        duration: 1000,
        delay: 1100,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      Animated.sequence([
        Animated.delay(1100),
        Animated.timing(rip2Opacity, { toValue: 0.55, duration: 40, useNativeDriver }),
        Animated.timing(rip2Opacity, { toValue: 0, duration: 960, easing: Easing.out(Easing.quad), useNativeDriver }),
      ]),
    ]);

    // 5. Typography word rise [NATIVE]
    const trustRiseAnim = Animated.parallel([
      Animated.timing(trustY, {
        toValue: 0,
        duration: 700,
        delay: 1450,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver,
      }),
      Animated.timing(trustOpacity, {
        toValue: 1,
        duration: 700,
        delay: 1450,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver,
      }),
    ]);

    const localRiseAnim = Animated.parallel([
      Animated.timing(localY, {
        toValue: 0,
        duration: 700,
        delay: 1600,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver,
      }),
      Animated.timing(localOpacity, {
        toValue: 1,
        duration: 700,
        delay: 1600,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver,
      }),
    ]);

    // 7. Inner white silhouette pop: delay 1050ms, duration 500ms [NATIVE]
    const innerPopAnim = Animated.parallel([
      Animated.timing(innerScale, {
        toValue: 1,
        duration: 500,
        delay: 1050,
        easing: Easing.bezier(0.34, 1.56, 0.64, 1),
        useNativeDriver,
      }),
      Animated.timing(innerOpacity, {
        toValue: 1,
        duration: 300,
        delay: 1050,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
    ]);

    // 8. Blue house pop: delay 1220ms, duration 500ms [NATIVE]
    const housePopAnim = Animated.parallel([
      Animated.timing(houseScale, {
        toValue: 1,
        duration: 500,
        delay: 1220,
        easing: Easing.bezier(0.34, 1.56, 0.64, 1),
        useNativeDriver,
      }),
      Animated.timing(houseOpacity, {
        toValue: 1,
        duration: 300,
        delay: 1220,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
    ]);

    // 9. Shine sweep across pin: delay 1900ms, duration 900ms
    const shineAnim = Animated.parallel([
      Animated.timing(shineX, {
        toValue: 260,
        duration: 900,
        delay: 1900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.delay(1900),
        Animated.timing(shineOpacity, { toValue: 1, duration: 180, easing: Easing.linear, useNativeDriver: false }),
        Animated.timing(shineOpacity, { toValue: 1, duration: 540, easing: Easing.linear, useNativeDriver: false }),
        Animated.timing(shineOpacity, { toValue: 0, duration: 180, easing: Easing.linear, useNativeDriver: false }),
      ]),
    ]);

    // 10. Overlay fade-out: delay 3500ms, duration 500ms [NATIVE]
    const overlayFadeAnim = Animated.timing(overlayOpacity, {
      toValue: 0,
      duration: 500,
      delay: 3500,
      easing: Easing.linear,
      useNativeDriver,
    });

    const composite = Animated.parallel([
      bgAnim,
      sunAnim,
      sweepAnim,
      haloAnim,
      Animated.parallel(moteAnimations),
      pinFadeAnim,
      pinDropAnim,
      pinScaleXAnim,
      pinScaleYAnim,
      rip1Anim,
      rip2Anim,
      trustRiseAnim,
      localRiseAnim,
      overlayFadeAnim,
      innerPopAnim,
      housePopAnim,
      shineAnim,
    ]);
    composite.start(({ finished }) => {
      if (finished) {
        setVisible(false);
      }
    });

    return () => {
      composite.stop();
    };
  }, [
    bgScale,
    pinOpacity,
    pinY,
    pinScaleX,
    pinScaleY,
    trustY,
    trustOpacity,
    localY,
    localOpacity,
    overlayOpacity,
    sunOpacity,
    sweepX,
    sweepOpacity,
    haloScale,
    haloOpacity,
    moteProgress,
    rip1R,
    rip1Opacity,
    rip2R,
    rip2Opacity,
    innerScale,
    innerOpacity,
    houseScale,
    houseOpacity,
    shineX,
    shineOpacity,
  ]);

  if (!visible) return null;
  if (Platform.OS === 'web') return <WebSplashOverlay />;

  return (
    <SplashLayer
      className="trust-splash-overlay"
      style={[styles.overlay, { opacity: overlayOpacity }]}
      pointerEvents="none"
    >
      {/* ── Background Layer (NATIVE SCALE) ─────────────────────────────────── */}
      <SplashLayer
        className="trust-splash-background"
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scale: bgScale }],
          },
        ]}
      >
        <Image
          source={require('@/assets/splash_screen.png')}
          style={styles.fullscreen}
          resizeMode="cover"
        />
      </SplashLayer>

      {/* ── Scaled SVG-aligned viewport (exact match for xMidYMid slice) ────── */}
      <View
        style={{
          position: 'absolute',
          width: boxW,
          height: boxH,
          left: (screenWidth - boxW) / 2,
          top: (screenHeight - boxH) / 2,
        }}
      >
        {/* Ambient sun glow (NATIVE DRIVER) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: (590 - 300) * svgScale,
            top: (1100 - 300) * svgScale,
            width: 600 * svgScale,
            height: 600 * svgScale,
            opacity: sunOpacity,
          }}
        >
          <Svg viewBox="290 800 600 600" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="sunGrad" cx={590} cy={1100} r={300} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#ffe3a8" stopOpacity={0.9} />
                <Stop offset="0.45" stopColor="#ffb98a" stopOpacity={0.35} />
                <Stop offset="1" stopColor="#ffb98a" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={590} cy={1100} r={300} fill="url(#sunGrad)" />
          </Svg>
        </Animated.View>

        {/* Full-screen light sweep (NATIVE DRIVER) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: -800 * svgScale,
            top: -200 * svgScale,
            width: 1100 * svgScale,
            height: (VH + 400) * svgScale,
            opacity: sweepOpacity,
            transform: [
              {
                translateX: sweepX.interpolate({
                  inputRange: [-200, 1700],
                  outputRange: [-200 * svgScale, 1700 * svgScale],
                }),
              },
            ],
          }}
        >
          <Svg viewBox={`-800 -200 1100 ${VH + 400}`} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={0} />
                <Stop offset="0.5" stopColor="#ffffff" stopOpacity={0.4} />
                <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect
              x={0}
              y={-200}
              width={190}
              height={VH + 400}
              fill="url(#sweepGrad)"
              transform="skewX(-22)"
            />
          </Svg>
        </Animated.View>

        {/* Floating motes (NATIVE DRIVER, pre-rasterized static circles) */}
        {MOTES.map((mote, index) => {
          const progress = moteProgress[index];
          const size = Math.max(1, Math.ceil(mote.radius * 2 * svgScale));
          const isGrad = index % 3 !== 0;

          return (
            <Animated.View
              key={index}
              style={{
                position: 'absolute',
                left: (mote.cx - mote.radius) * svgScale,
                top: (mote.cy - mote.radius) * svgScale,
                width: size,
                height: size,
                opacity: progress.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 0.9, 0],
                }),
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -110 * svgScale],
                    }),
                  },
                ],
              }}
            >
              <Svg viewBox={`0 0 ${mote.radius * 2} ${mote.radius * 2}`} style={StyleSheet.absoluteFill}>
                {isGrad && (
                  <Defs>
                    <RadialGradient id={`moteGrad-${index}`} cx="50%" cy="50%" r="50%">
                      <Stop offset="0" stopColor="#ffffff" stopOpacity={1} />
                      <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
                    </RadialGradient>
                  </Defs>
                )}
                <Circle
                  cx={mote.radius}
                  cy={mote.radius}
                  r={mote.radius}
                  fill={isGrad ? `url(#moteGrad-${index})` : '#ffe2a8'}
                  fillOpacity={mote.fillOpacity}
                />
              </Svg>
            </Animated.View>
          );
        })}

        {/* Pin halo (NATIVE DRIVER) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: (470 - 210) * svgScale,
            top: (455 - 210) * svgScale,
            width: 420 * svgScale,
            height: 420 * svgScale,
            opacity: haloOpacity,
            transform: [{ scale: haloScale }],
          }}
        >
          <Svg viewBox="260 245 420 420" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="haloGrad" cx={470} cy={455} r={210} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
                <Stop offset="0.5" stopColor="#dfe4ff" stopOpacity={0.5} />
                <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={470} cy={455} r={210} fill="url(#haloGrad)" />
          </Svg>
        </Animated.View>

        {/* Ripple 1 (NATIVE DRIVER) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: (470 - 70) * svgScale,
            top: (598 - 26) * svgScale,
            width: 140 * svgScale,
            height: 52 * svgScale,
            opacity: rip1Opacity,
            transform: [{ scale: rip1R }],
          }}
        >
          <Svg viewBox="0 0 140 52" style={StyleSheet.absoluteFill}>
            <Ellipse cx={70} cy={26} rx={60} ry={16} fill="none" stroke="#6a6df5" strokeWidth={3} />
          </Svg>
        </Animated.View>

        {/* Ripple 2 (NATIVE DRIVER) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: (470 - 70) * svgScale,
            top: (598 - 26) * svgScale,
            width: 140 * svgScale,
            height: 52 * svgScale,
            opacity: rip2Opacity,
            transform: [{ scale: rip2R }],
          }}
        >
          <Svg viewBox="0 0 140 52" style={StyleSheet.absoluteFill}>
            <Ellipse cx={70} cy={26} rx={60} ry={16} fill="none" stroke="#6a6df5" strokeWidth={3} />
          </Svg>
        </Animated.View>

        {/* ── Pin Layer (NATIVE WATER-DROPLET IMPACT SQUASH & BOUNCE) ─────── */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transformOrigin: '50% 35.23%',
              opacity: pinOpacity,
              transform: [
                {
                  translateY: pinY.interpolate({
                    inputRange: [-240, 0],
                    outputRange: [-240 * svgScale, 0],
                  }),
                },
                { scaleX: pinScaleX },
                { scaleY: pinScaleY },
              ],
            },
          ]}
        >
          {/* Pin body + clipped shine */}
          <Svg
            viewBox="345 310 250 295"
            style={{
              position: 'absolute',
              left: 345 * svgScale,
              top: 310 * svgScale,
              width: 250 * svgScale,
              height: 295 * svgScale,
            }}
          >
            <Defs>
              {/* Pin linear gradient: #2f8bff -> #5a34f0 */}
              <LinearGradient id="pinGrad" gradientUnits="userSpaceOnUse" x1={357} y1={330} x2={580} y2={590}>
                <Stop offset="0" stopColor="#2f8bff" />
                <Stop offset="1" stopColor="#5a34f0" />
              </LinearGradient>

              {/* Shine linear gradient for pin */}
              <LinearGradient id="shineGrad" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <Stop offset="0.5" stopColor="#ffffff" stopOpacity="0.6" />
                <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </LinearGradient>

              {/* Pin clip path for shine */}
              <ClipPath id="pinClip">
                <Path d="M470 589 L391.9 514.9 A113.5 113.5 0 1 1 548.1 514.9 Z" />
              </ClipPath>
            </Defs>

            {/* Map pin body */}
            <Path
              d="M470 589 L391.9 514.9 A113.5 113.5 0 1 1 548.1 514.9 Z"
              fill="url(#pinGrad)"
              stroke="url(#pinGrad)"
              strokeWidth={6}
              strokeLinejoin="round"
            />

            <G clipPath="url(#pinClip)">
              <AnimatedRect
                x={Animated.add(shineX, 330)}
                y={300}
                width={70}
                height={320}
                fill="url(#shineGrad)"
                opacity={shineOpacity}
                transform="skewX(-20)"
              />
            </G>
          </Svg>

          {/* Inner white silhouette + chimney (NATIVE DRIVER pop centered at 470, 443) */}
          <Animated.View
            style={{
              position: 'absolute',
              left: (470 - 70) * svgScale,
              top: (443 - 70) * svgScale,
              width: 140 * svgScale,
              height: 140 * svgScale,
              opacity: innerOpacity,
              transform: [{ scale: innerScale }],
            }}
          >
            <Svg viewBox="-70 -70 140 140" style={StyleSheet.absoluteFill}>
              <Path
                d="M -0.9 -64.4 C -2.6 -64.1 -4.9 -63.2 -6.4 -62.2 C -7.7 -61.3 -11.9 -57.8 -22.9 -48.3 C -26.7 -45.1 -33.2 -39.5 -37.4 -35.8 C -53.1 -22.4 -54.0 -21.5 -56.2 -18.1 C -65.0 -4.7 -64.6 18.2 -55.4 34.3 C -52.3 39.7 -49.4 43.5 -45.0 47.9 C -36.0 57.0 -25.4 62.0 -10.6 64.3 C -7.6 64.7 -6.2 64.8 -0.0 64.8 C 6.5 64.8 7.3 64.8 10.9 64.2 C 25.9 61.7 36.7 56.4 46.4 46.7 C 53.4 39.7 58.0 32.3 61.0 23.1 C 65.0 10.9 64.6 -3.6 59.8 -13.8 C 58.3 -17.1 56.4 -19.8 53.2 -23.0 L 50.3 -26.0 50.2 -33.7 C 50.1 -42.3 50.1 -42.1 48.5 -43.8 C 47.0 -45.2 45.9 -45.5 42.5 -45.5 C 39.1 -45.5 38.4 -45.3 36.7 -43.7 C 35.6 -42.7 34.8 -41.1 34.8 -39.7 C 34.8 -39.0 35.3 -38.6 24.0 -48.8 C 10.4 -61.1 9.2 -62.1 6.8 -63.3 C 4.6 -64.4 1.4 -64.8 -0.9 -64.4 Z"
                fill="#ffffff"
              />
            </Svg>
          </Animated.View>

          {/* Inner blue house + door (NATIVE DRIVER pop centered at 470, 443) */}
          <Animated.View
            style={{
              position: 'absolute',
              left: (470 - 40) * svgScale,
              top: (443 - 40) * svgScale,
              width: 80 * svgScale,
              height: 80 * svgScale,
              opacity: houseOpacity,
              transform: [{ scale: houseScale }],
            }}
          >
            <Svg viewBox="-40 -40 80 80" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="houseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0" stopColor="#3365fb" />
                  <Stop offset="1" stopColor="#4a3ffc" />
                </LinearGradient>
              </Defs>
              <Path
                d="M -1.0 -27.6 C -1.5 -27.3 -2.9 -26.2 -4.2 -25.1 C -5.6 -24.0 -8.1 -21.9 -9.8 -20.5 C -11.5 -19.1 -14.0 -17.1 -15.3 -16.0 C -16.6 -14.9 -20.4 -11.8 -23.7 -9.1 C -27.0 -6.4 -30.4 -3.7 -31.2 -3.0 C -33.3 -1.3 -33.6 -0.5 -32.9 1.0 C -32.3 2.1 -30.8 2.5 -28.2 2.4 L -26.0 2.2 -26.0 16.2 C -25.9 29.1 -25.9 30.3 -25.5 31.0 C -24.6 32.6 -24.3 32.6 -15.8 32.6 L -8.2 32.6 -7.6 31.9 L -7.0 31.3 -7.0 24.4 C -7.0 16.8 -7.0 16.7 -5.5 15.8 C -4.8 15.4 -4.1 15.3 -0.4 15.2 C 4.8 15.1 5.6 15.2 6.7 16.1 L 7.5 16.8 7.7 24.0 C 7.8 31.2 7.8 31.3 8.3 31.8 C 8.9 32.4 8.9 32.4 16.5 32.4 C 23.9 32.4 24.2 32.4 24.9 31.9 C 26.5 30.7 26.4 31.2 26.4 15.8 L 26.4 2.0 29.2 2.0 C 32.3 2.0 33.1 1.7 33.6 0.5 C 34.3 -1.1 33.8 -1.7 27.1 -7.3 C 24.3 -9.8 9.7 -22.3 6.8 -24.8 C 3.2 -27.9 2.8 -28.1 1.2 -28.1 C 0.2 -28.1 -0.4 -28.0 -1.0 -27.6 Z"
                fill="url(#houseGrad)"
              />
            </Svg>
          </Animated.View>
        </Animated.View>

        {/* ── Typography: delayed word-by-word rise (NATIVE DRIVER) ────────── */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: trustOpacity,
              transform: [
                {
                  translateY: trustY.interpolate({
                    inputRange: [0, 34],
                    outputRange: [0, 34 * svgScale],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg viewBox={`0 0 ${VW} ${VH}`} style={StyleSheet.absoluteFill}>
            <SvgText
              x={468}
              y={676}
              textAnchor="end"
              fontSize={80}
              fontFamily="PlusJakartaSans-ExtraBold"
              fontWeight={800}
              fill="#0b0d3b"
            >
              Trust
            </SvgText>
          </Svg>
        </Animated.View>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: localOpacity,
              transform: [
                {
                  translateY: localY.interpolate({
                    inputRange: [0, 34],
                    outputRange: [0, 34 * svgScale],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg viewBox={`0 0 ${VW} ${VH}`} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient
                id="localGrad"
                x1={472}
                y1={0}
                x2={679}
                y2={0}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor="#3a7ff5" />
                <Stop offset="1" stopColor="#4a3ff0" />
              </LinearGradient>
            </Defs>
            <SvgText
              x={472}
              y={676}
              textAnchor="start"
              fontSize={80}
              fontFamily="PlusJakartaSans-ExtraBold"
              fontWeight={800}
              fill="url(#localGrad)"
            >
              Local
            </SvgText>
          </Svg>
        </Animated.View>
      </View>
    </SplashLayer>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    overflow: 'hidden',
    backgroundColor: '#e7ecfd',
  },
  fullscreen: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
});
