import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GAME_THEME, lightenColor, withAlpha } from "../../constants/theme";

const BUTTON_SIZE = 58;
const BUTTON_DEPTH = 4;

export type CircleButtonVariant = "gold" | "espresso" | "caramel" | "red";

interface CircleActionButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  variant?: CircleButtonVariant;
  style?: ViewStyle;
}

const PRESETS = {
  gold: {
    colors: [
      lightenColor(GAME_THEME.button.gold.bg, 0.22),
      GAME_THEME.button.gold.bg,
      GAME_THEME.button.gold.border,
    ] as const,
    shadow: GAME_THEME.button.gold.bevel,
    iconColor: GAME_THEME.button.gold.text,
  },
  espresso: {
    colors: [
      GAME_THEME.button.espresso.border,
      GAME_THEME.button.espresso.bg,
      GAME_THEME.button.espresso.bevel,
    ] as const,
    shadow: GAME_THEME.text.primary,
    iconColor: GAME_THEME.button.espresso.text,
  },
  caramel: {
    colors: [
      lightenColor(GAME_THEME.button.caramel.bg, 0.16),
      GAME_THEME.button.caramel.bg,
      GAME_THEME.button.caramel.border,
    ] as const,
    shadow: GAME_THEME.button.caramel.bevel,
    iconColor: GAME_THEME.button.caramel.text,
  },
  red: {
    colors: [
      lightenColor(GAME_THEME.button.red.bg, 0.14),
      GAME_THEME.button.red.bg,
      GAME_THEME.button.red.border,
    ] as const,
    shadow: GAME_THEME.button.red.bevel,
    iconColor: GAME_THEME.button.red.text,
  },
} as const;

export function CircleActionButton({
  onPress,
  children,
  variant = "gold",
  style,
}: CircleActionButtonProps) {
  const [pressed, setPressed] = useState(false);
  const preset = PRESETS[variant];

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.shadowBase, { backgroundColor: preset.shadow }]} />
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={({ pressed: isPressed }) => [
          styles.face,
          {
            transform: [
              { translateY: isPressed || pressed ? 2.5 : 0 },
              { scale: isPressed || pressed ? 0.96 : 1 },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={preset.colors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.topShine} />
          <View style={styles.iconWrap}>{children}</View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

export function GearIcon({
  color = GAME_THEME.button.espresso.text,
}: {
  color?: string;
}) {
  return <Text style={[styles.gearIcon, { color }]}>⚙</Text>;
}

export function MenuIcon({
  color = GAME_THEME.button.caramel.text,
}: {
  color?: string;
}) {
  return (
    <View style={styles.menuIcon}>
      <View style={[styles.menuLine, { backgroundColor: color }]} />
      <View style={[styles.menuLine, { backgroundColor: color }]} />
      <View style={[styles.menuLine, { backgroundColor: color }]} />
    </View>
  );
}

export function StatsIcon({ color }: { color?: string }) {
  return <MenuIcon color={color} />;
}

export function HelpIcon({
  color = GAME_THEME.button.gold.text,
}: {
  color?: string;
}) {
  return <Text style={[styles.helpIcon, { color }]}>?</Text>;
}

const styles = StyleSheet.create({
  wrapper: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE + BUTTON_DEPTH,
    alignItems: "center",
  },
  shadowBase: {
    position: "absolute",
    bottom: 0,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 1.5,
    borderColor: GAME_THEME.text.primary,
  },
  face: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    overflow: "hidden",
  },
  gradient: {
    flex: 1,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 3.5,
    borderColor: GAME_THEME.surface.card,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  topShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "40%",
    backgroundColor: withAlpha(GAME_THEME.surface.card, 0.25),
    borderTopLeftRadius: BUTTON_SIZE / 2,
    borderTopRightRadius: BUTTON_SIZE / 2,
  },
  iconWrap: {
    justifyContent: "center",
    alignItems: "center",
  },
  gearIcon: {
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: withAlpha(GAME_THEME.text.primary, 0.22),
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
    marginTop: -1,
  },
  helpIcon: {
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: withAlpha(GAME_THEME.surface.card, 0.35),
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0,
    includeFontPadding: false,
  },
  menuIcon: {
    width: 20,
    gap: 3.5,
    alignItems: "center",
  },
  menuLine: {
    width: 20,
    height: 3.5,
    borderRadius: 2,
  },
});
