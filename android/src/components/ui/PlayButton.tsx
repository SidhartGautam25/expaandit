import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GAME_THEME, lightenColor, withAlpha } from "../../constants/theme";

const BUTTON_WIDTH = 255;
const BUTTON_HEIGHT = 82;
const CORNER_RADIUS = 30;
const BEVEL_DEPTH = 5;

const PLAYFUL_FONT_BOLD = Platform.select({
  ios: "Fredoka_700Bold",
  android: "Fredoka_700Bold",
  web: "'Fredoka', 'Fredoka_700Bold', 'sans-serif-rounded', sans-serif",
  default: "Fredoka_700Bold",
});

const PLAYFUL_FONT_SEMIBOLD = Platform.select({
  ios: "Fredoka_600SemiBold",
  android: "Fredoka_600SemiBold",
  web: "'Fredoka', 'Fredoka_600SemiBold', 'sans-serif-rounded', sans-serif",
  default: "Fredoka_600SemiBold",
});

const PLAY_GRADIENT = [
  lightenColor(GAME_THEME.button.red.bg, 0.14),
  GAME_THEME.button.red.bg,
  GAME_THEME.button.red.border,
] as const;

interface PlayButtonProps {
  levelNumber: number;
  subtitle?: string;
  onPress: () => void;
}

export function PlayButton({ levelNumber, subtitle, onPress }: PlayButtonProps) {
  const [pressed, setPressed] = useState(false);

  const formattedSubtitle = subtitle
    ? subtitle.includes("✦")
      ? subtitle
      : `✦ ${subtitle} ✦`
    : `✦ Level ${levelNumber} ✦`;

  return (
    <View style={styles.wrapper}>
      {/* 3D Bottom Bevel Lip */}
      <View style={styles.shadowBase} />

      {/* Button Face with Warm Cream Border & Tactile Press Feedback */}
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={({ pressed: isPressed }) => [
          styles.face,
          {
            transform: [
              { translateY: isPressed || pressed ? 3 : 0 },
              { scale: isPressed || pressed ? 0.98 : 1 },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={PLAY_GRADIENT}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.gradient}
        >
          {/* Top Gloss Highlights */}
          <View style={styles.topShine} />
          <View style={styles.glossPill} />

          <View style={styles.labelColumn}>
            <Text style={styles.playText}>PLAY!</Text>
            <Text style={styles.levelSubtitle}>{formattedSubtitle}</Text>
          </View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: BUTTON_WIDTH,
    height: BUTTON_HEIGHT + BEVEL_DEPTH,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  shadowBase: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: CORNER_RADIUS,
    backgroundColor: GAME_THEME.button.red.bevel,
    borderWidth: 2,
    borderColor: GAME_THEME.text.primary,
  },
  face: {
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: CORNER_RADIUS,
    overflow: "hidden",
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: CORNER_RADIUS,
    borderWidth: 3.5,
    borderColor: GAME_THEME.surface.card,
    overflow: "hidden",
  },
  topShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "38%",
    backgroundColor: withAlpha(GAME_THEME.surface.card, 0.24),
    borderTopLeftRadius: CORNER_RADIUS,
    borderTopRightRadius: CORNER_RADIUS,
  },
  glossPill: {
    position: "absolute",
    top: 7,
    left: 20,
    width: 36,
    height: 12,
    borderRadius: 6,
    backgroundColor: withAlpha(GAME_THEME.surface.card, 0.42),
    transform: [{ rotate: "-14deg" }],
  },
  labelColumn: {
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
    paddingTop: 2,
  },
  playText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 38,
    fontWeight: "700",
    color: GAME_THEME.text.onRedStrong,
    letterSpacing: 1.5,
    textAlign: "center",
    textShadowColor: withAlpha(GAME_THEME.text.primary, 0.45),
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  levelSubtitle: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 15,
    fontWeight: "600",
    color: GAME_THEME.text.onRed,
    letterSpacing: 0.6,
    textAlign: "center",
    textShadowColor: withAlpha(GAME_THEME.text.primary, 0.35),
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
    marginTop: -2,
  },
});
