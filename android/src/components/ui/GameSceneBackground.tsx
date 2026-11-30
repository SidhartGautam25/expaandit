import React from "react";
import { StyleSheet, View, ViewStyle, StyleProp } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GAME_SCENE } from "../../constants/theme";

interface GameSceneBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/** 6-sided rounded hexagon generated via 3 overlapping rotated bars */
function HexagonShape({
  size = 28,
  color = "#FACAB3",
  style,
}: {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const width = size;
  const height = size * 0.58;
  const radius = size * 0.16;

  return (
    <View style={[{ width: size, height: size, alignItems: "center", justifyContent: "center" }, style]}>
      <View style={[styles.hexBar, { width, height, borderRadius: radius, backgroundColor: color }]} />
      <View
        style={[
          styles.hexBar,
          { width, height, borderRadius: radius, backgroundColor: color, transform: [{ rotate: "60deg" }] },
        ]}
      />
      <View
        style={[
          styles.hexBar,
          { width, height, borderRadius: radius, backgroundColor: color, transform: [{ rotate: "-60deg" }] },
        ]}
      />
    </View>
  );
}

/** Soft rounded foliage tufts at the bottom corners */
function CornerFoliage({ position }: { position: "left" | "right" }) {
  const isLeft = position === "left";
  return (
    <View
      style={[
        styles.foliageContainer,
        isLeft ? { left: -14 } : { right: -14 },
      ]}
      pointerEvents="none"
    >
      {/* Background shadow tuft */}
      <View
        style={[
          styles.bushBubble,
          {
            width: 46,
            height: 46,
            borderRadius: 23,
            backgroundColor: GAME_SCENE.decor.bushDark,
            bottom: -6,
            left: isLeft ? 12 : undefined,
            right: isLeft ? undefined : 12,
          },
        ]}
      />
      {/* Main middle tuft */}
      <View
        style={[
          styles.bushBubble,
          {
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: GAME_SCENE.decor.bushMain,
            bottom: -14,
            left: isLeft ? -4 : undefined,
            right: isLeft ? undefined : -4,
          },
        ]}
      />
      {/* Top highlight tuft */}
      <View
        style={[
          styles.bushBubble,
          {
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: GAME_SCENE.decor.bushLight,
            bottom: 6,
            left: isLeft ? 4 : undefined,
            right: isLeft ? undefined : 4,
          },
        ]}
      />
    </View>
  );
}

/** Floating margin accents and bottom corner foliage */
function BackgroundDecorations() {
  if (!GAME_SCENE.decor.enabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Left margin floating hexagons */}
      <HexagonShape
        size={20}
        color={GAME_SCENE.decor.hexagonYellow}
        style={{ position: "absolute", top: "18%", left: -6, opacity: 0.6 }}
      />
      <HexagonShape
        size={30}
        color={GAME_SCENE.decor.hexagonPeach}
        style={{ position: "absolute", top: "25%", left: -10, opacity: 0.65 }}
      />
      <HexagonShape
        size={16}
        color={GAME_SCENE.decor.hexagonSage}
        style={{ position: "absolute", top: "38%", left: -4, opacity: 0.55 }}
      />
      <HexagonShape
        size={24}
        color={GAME_SCENE.decor.hexagonYellow}
        style={{ position: "absolute", top: "48%", left: -8, opacity: 0.6 }}
      />
      <HexagonShape
        size={34}
        color={GAME_SCENE.decor.hexagonPeach}
        style={{ position: "absolute", top: "66%", left: -12, opacity: 0.65 }}
      />
      <HexagonShape
        size={18}
        color={GAME_SCENE.decor.hexagonSage}
        style={{ position: "absolute", top: "75%", left: 4, opacity: 0.5 }}
      />

      {/* Right margin floating hexagons */}
      <HexagonShape
        size={24}
        color={GAME_SCENE.decor.hexagonSage}
        style={{ position: "absolute", top: "20%", right: -8, opacity: 0.6 }}
      />
      <HexagonShape
        size={18}
        color={GAME_SCENE.decor.hexagonYellow}
        style={{ position: "absolute", top: "32%", right: 2, opacity: 0.5 }}
      />
      <HexagonShape
        size={28}
        color={GAME_SCENE.decor.hexagonPeach}
        style={{ position: "absolute", top: "44%", right: -10, opacity: 0.65 }}
      />
      <HexagonShape
        size={20}
        color={GAME_SCENE.decor.hexagonSage}
        style={{ position: "absolute", top: "58%", right: -6, opacity: 0.55 }}
      />
      <HexagonShape
        size={26}
        color={GAME_SCENE.decor.hexagonYellow}
        style={{ position: "absolute", top: "72%", right: -8, opacity: 0.6 }}
      />

      {/* Bottom corner green bushes */}
      <CornerFoliage position="left" />
      <CornerFoliage position="right" />
    </View>
  );
}

/** Warm vintage cream screen background with subtle mid-century margin accents */
export function GameSceneBackground({ children, style }: GameSceneBackgroundProps) {
  return (
    <LinearGradient
      colors={[...GAME_SCENE.backgroundGradient]}
      locations={[...GAME_SCENE.backgroundLocations]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[styles.gradient, style]}
    >
      <BackgroundDecorations />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    overflow: "hidden",
  },
  hexBar: {
    position: "absolute",
  },
  foliageContainer: {
    position: "absolute",
    bottom: 0,
    width: 70,
    height: 50,
  },
  bushBubble: {
    position: "absolute",
  },
});
