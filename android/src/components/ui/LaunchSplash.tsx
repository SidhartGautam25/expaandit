import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { APP_NAME } from "../../constants/app";
import { GAME_THEME } from "../../constants/theme";

const SPLASH_ICON = require("../../../assets/images/splash-icon.png");

interface LaunchSplashProps {
  onReadyToReveal: () => void;
  onFinish: () => void;
}

const PROGRESS_DURATION_MS = 1100;
const FADE_OUT_DURATION_MS = 280;
const BAR_WIDTH = 220;

export default function LaunchSplash({
  onReadyToReveal,
  onFinish,
}: LaunchSplashProps) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(1);
  const logoScale = useSharedValue(0.92);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    logoScale.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });

    progress.value = withTiming(1, {
      duration: PROGRESS_DURATION_MS,
      easing: Easing.inOut(Easing.cubic),
    });

    opacity.value = withDelay(
      PROGRESS_DURATION_MS + 120,
      withTiming(
        0,
        { duration: FADE_OUT_DURATION_MS, easing: Easing.out(Easing.quad) },
        (finished) => {
          "worklet";
          if (finished) {
            scheduleOnRN(onFinish);
          }
        }
      )
    );

    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const ratio = Math.min(1, elapsed / PROGRESS_DURATION_MS);
      setPercent(Math.round(ratio * 100));
      if (ratio >= 1) clearInterval(timer);
    }, 50);

    return () => clearInterval(timer);
  }, [logoScale, opacity, onFinish, progress]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const barFillStyle = useAnimatedStyle(() => ({
    width: progress.value * BAR_WIDTH,
  }));

  return (
    <Animated.View
      style={[styles.overlay, containerStyle]}
      onLayout={onReadyToReveal}
      pointerEvents="auto"
    >
      <View style={styles.centerContent}>
        <Animated.View style={[styles.logoRing, logoStyle]}>
          <Image
            source={SPLASH_ICON}
            style={styles.logoImage}
            contentFit="contain"
          />
        </Animated.View>

        <Text style={styles.title}>{APP_NAME.toUpperCase()}</Text>
        <Text style={styles.tagline}>EXPAND • GULP • FREEZE • WIN</Text>

        <View style={styles.loaderSection}>
          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFill, barFillStyle]} />
          </View>
          <Text style={styles.loadingLabel}>
            {percent < 100 ? `LOADING ${percent}%` : "READY"}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: GAME_THEME.surface.card,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 9999,
  },
  centerContent: {
    alignItems: "center",
    paddingHorizontal: 32,
  },
  logoRing: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderWidth: 2.5,
    borderColor: GAME_THEME.player2.border,
    borderBottomWidth: 5,
    borderBottomColor: GAME_THEME.player2.bevel,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
    shadowColor: GAME_THEME.surface.cardBevel,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  logoImage: {
    width: 86,
    height: 86,
  },
  title: {
    fontFamily: "Fredoka_700Bold",
    fontSize: 36,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    letterSpacing: 5,
  },
  tagline: {
    fontFamily: "Fredoka_600SemiBold",
    fontSize: 11,
    fontWeight: "700",
    color: GAME_THEME.player1.border,
    letterSpacing: 2,
    marginTop: 6,
    marginBottom: 40,
  },
  loaderSection: {
    alignItems: "center",
    width: BAR_WIDTH,
  },
  barTrack: {
    width: BAR_WIDTH,
    height: 10,
    borderRadius: 5,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 5,
    backgroundColor: GAME_THEME.player2.bg,
  },
  loadingLabel: {
    fontFamily: "Fredoka_600SemiBold",
    fontSize: 10,
    fontWeight: "700",
    color: GAME_THEME.text.muted,
    letterSpacing: 2,
    marginTop: 12,
  },
});
