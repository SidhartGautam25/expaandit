import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Image } from "expo-image";
import { APP_NAME } from "../../constants/app";
import { GAME_THEME } from "../../constants/theme";

const SPLASH_ICON = require("../../../assets/images/splash-icon.png");

interface AppLoadingScreenProps {
  message?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppLoadingScreen({ message, style }: AppLoadingScreenProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.centerContent}>
        <View style={styles.logoRing}>
          <Image
            source={SPLASH_ICON}
            style={styles.logoImage}
            contentFit="contain"
          />
        </View>

        <Text style={styles.title}>{APP_NAME.toUpperCase()}</Text>
        <Text style={styles.tagline}>EXPAND • GULP • FREEZE • WIN</Text>

        <View style={styles.pillContainer}>
          <ActivityIndicator
            size="small"
            color={GAME_THEME.player1.bg}
            style={message ? styles.spinner : undefined}
          />
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: GAME_THEME.surface.card,
  },
  centerContent: {
    alignItems: "center",
    paddingHorizontal: 32,
  },
  logoRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderWidth: 2.5,
    borderColor: GAME_THEME.player2.border,
    borderBottomWidth: 5,
    borderBottomColor: GAME_THEME.player2.bevel,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: GAME_THEME.surface.cardBevel,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  logoImage: {
    width: 82,
    height: 82,
  },
  title: {
    fontFamily: "Fredoka_700Bold",
    fontSize: 32,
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
    marginBottom: 32,
  },
  pillContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GAME_THEME.surface.cardInner,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
  },
  spinner: {
    marginRight: 10,
  },
  message: {
    fontFamily: "Fredoka_600SemiBold",
    color: GAME_THEME.text.secondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
});
