import { useCallback, useState } from "react";
import { Stack } from "expo-router";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts, Fredoka_700Bold, Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { GAME_THEME } from "../constants/theme";
import { useGameSounds } from "../hooks/useGameSounds";
import { GameConfigProvider, useGameConfig } from "../context/GameConfigContext";
import LaunchSplash from "../components/ui/LaunchSplash";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
  useGameSounds();
  const { loading } = useGameConfig();
  const [fontsLoaded] = useFonts({
    Fredoka_700Bold,
    Fredoka_600SemiBold,
  });
  const [splashDone, setSplashDone] = useState(false);

  const handleReadyToReveal = useCallback(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  if (loading || !fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: GAME_THEME.surface.card }}>
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: GAME_THEME.surface.card }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
      {!splashDone && (
        <LaunchSplash
          onReadyToReveal={handleReadyToReveal}
          onFinish={handleSplashFinish}
        />
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <GameConfigProvider>
      <AppShell />
    </GameConfigProvider>
  );
}
