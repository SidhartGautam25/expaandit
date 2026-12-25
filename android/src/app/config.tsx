import React, { useEffect } from "react";
import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useGameConfig } from "../hooks/useGameConfig";
import { useCampaignProgress } from "../hooks/useCampaignProgress";
import { ALL_CAMPAIGN_LEVELS, getCampaignLevel } from "../registries/campaignLevels";
import { CampaignLevelSelector } from "../components/ui/CampaignLevelSelector";
import { GameSceneBackground } from "../components/ui/GameSceneBackground";
import { EXTRUSION_THEME, GAME_THEME } from "../constants/theme";
import { createBoardFromLevel } from "../engine/board/boardFactory";
import { getCellTerritoryZone } from "../engine/extrusion/extrusionEngine";
import { CampaignLevel } from "../types/level";

function BoardPreview({ level, size = 80 }: { level: CampaignLevel; size?: number }) {
  const board = React.useMemo(() => {
    return createBoardFromLevel(level);
  }, [level]);

  const cellSize = size / Math.max(level.rows, level.cols);
  const boardWidth = cellSize * level.cols;
  const boardHeight = cellSize * level.rows;

  return (
    <View
      style={[
        styles.previewContainer,
        {
          width: size,
          height: size,
        },
      ]}
    >
      <View style={{ width: boardWidth, height: boardHeight, position: "relative" }}>
        {/* Territory tiles */}
        {Array.from({ length: level.rows }, (_, row) =>
          Array.from({ length: level.cols }, (_, col) => {
            if (board.cellMap[row]?.[col] !== null) return null;
            const zone = getCellTerritoryZone(board, row, col);
            if (zone === "void") return null;
            const bg =
              zone === "neutral"
                ? EXTRUSION_THEME.neutral.bg
                : EXTRUSION_THEME[zone].territoryBg;

            const gap = 0.8;
            return (
              <View
                key={`t-${row}-${col}`}
                style={{
                  position: "absolute",
                  left: col * cellSize + gap,
                  top: row * cellSize + gap,
                  width: cellSize - gap * 2,
                  height: cellSize - gap * 2,
                  backgroundColor: bg,
                  borderRadius: 1.5,
                }}
              />
            );
          })
        )}

        {/* Neutral / Wall / Green blocks */}
        {Object.values(board.boxes).map((box) => {
          return box.cells.map((cell) => {
            const hasTopNeighbor = box.cells.some((c) => c.row === cell.row - 1 && c.col === cell.col);
            const hasBottomNeighbor = box.cells.some((c) => c.row === cell.row + 1 && c.col === cell.col);
            const hasLeftNeighbor = box.cells.some((c) => c.row === cell.row && c.col === cell.col - 1);
            const hasRightNeighbor = box.cells.some((c) => c.row === cell.row && c.col === cell.col + 1);

            const gap = 0.8;
            const left = cell.col * cellSize + (hasLeftNeighbor ? 0 : gap);
            const top = cell.row * cellSize + (hasTopNeighbor ? 0 : gap);
            const width = cellSize - (hasLeftNeighbor ? 0 : gap) - (hasRightNeighbor ? 0 : gap);
            const height = cellSize - (hasTopNeighbor ? 0 : gap) - (hasBottomNeighbor ? 0 : gap);

            const r = 2;
            const borderTopLeftRadius = hasTopNeighbor || hasLeftNeighbor ? 0 : r;
            const borderTopRightRadius = hasTopNeighbor || hasRightNeighbor ? 0 : r;
            const borderBottomLeftRadius = hasBottomNeighbor || hasLeftNeighbor ? 0 : r;
            const borderBottomRightRadius = hasBottomNeighbor || hasRightNeighbor ? 0 : r;

            return (
              <View
                key={`${box.id}-${cell.row}-${cell.col}`}
                style={{
                  position: "absolute",
                  left,
                  top,
                  width,
                  height,
                  backgroundColor: box.baseColor,
                  borderTopLeftRadius,
                  borderTopRightRadius,
                  borderBottomLeftRadius,
                  borderBottomRightRadius,
                }}
              />
            );
          });
        })}
      </View>
    </View>
  );
}

export default function ConfigScreen() {
  const router = useRouter();
  const { config, loading, updateConfig, reloadConfig } = useGameConfig();
  const {
    progress,
    loading: progressLoading,
    highestUnlockedLevelId,
    reloadProgress,
  } = useCampaignProgress();

  const campaignLevel = getCampaignLevel(config.campaignLevelId ?? "campaign-0");

  useFocusEffect(
    React.useCallback(() => {
      void reloadProgress();
      void reloadConfig();
    }, [reloadProgress, reloadConfig])
  );

  useEffect(() => {
    if (loading || progressLoading) return;
    if (config.gameMode !== "bot") return;
    if (campaignLevel.campaignNumber > progress.highestUnlocked) {
      updateConfig({ campaignLevelId: highestUnlockedLevelId });
    }
  }, [
    loading,
    progressLoading,
    config.gameMode,
    campaignLevel.campaignNumber,
    progress.highestUnlocked,
    highestUnlockedLevelId,
    updateConfig,
  ]);

  if (loading || progressLoading) {
    return (
      <GameSceneBackground style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </GameSceneBackground>
    );
  }

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const isRedSelected = config.player1Color !== "yellow";
  const isYellowSelected = config.player1Color === "yellow";

  return (
    <GameSceneBackground>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right", "bottom"]}>
        {/* Game-Themed Top Bar */}
        <View style={styles.headerWrapper}>
          <View style={styles.headerBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={12}
              style={({ pressed }) => [styles.backButton, pressed && styles.btnPressed]}
              onPress={handleBack}
            >
              <Text style={styles.backText}>◀ BACK</Text>
            </Pressable>

            <Text style={styles.title}>GAME SETTINGS</Text>

            <View style={styles.headerSpacer} />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* GAME MODE CARD */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionPill}>
                <Text style={styles.sectionPillText}>GAME MODE</Text>
              </View>
            </View>

            <View style={styles.modeToggleRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.modeButton,
                  config.gameMode === "bot" && styles.modeButtonSelected,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => updateConfig({ gameMode: "bot" })}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    config.gameMode === "bot" && styles.modeButtonTextSelected,
                  ]}
                >
                  🤖 VS BOT
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.modeButton,
                  config.gameMode === "pvp" && styles.modeButtonSelected,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => updateConfig({ gameMode: "pvp" })}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    config.gameMode === "pvp" && styles.modeButtonTextSelected,
                  ]}
                >
                  👥 PVP OFFLINE
                </Text>
              </Pressable>
            </View>

            <Text style={styles.hintText}>
              {config.gameMode === "bot"
                ? "Choose your campaign stage below. Beat each stage to unlock the next."
                : "Play offline player vs player. Choose a board layout below to play on."}
            </Text>
          </View>

          {/* CAMPAIGN STAGE SELECTOR CARD */}
          {config.gameMode === "bot" && (
            <View style={styles.card}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionPill}>
                  <Text style={styles.sectionPillText}>CAMPAIGN</Text>
                </View>
              </View>

              <CampaignLevelSelector
                currentLevelId={config.campaignLevelId ?? "campaign-0"}
                onSelectLevel={(id) => updateConfig({ campaignLevelId: id })}
                highestUnlocked={progress.highestUnlocked}
                completedLevelIds={progress.completedLevelIds}
              />
            </View>
          )}

          {/* PLAYER 1 COLOR CARD */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionPill}>
                <Text style={styles.sectionPillText}>PLAYER 1 COLOR</Text>
              </View>
            </View>

            <View style={styles.modeToggleRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.modeButton,
                  isRedSelected && styles.colorButtonRedSelected,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => updateConfig({ player1Color: "red" })}
              >
                <View style={styles.colorChoiceInner}>
                  <View style={[styles.colorSwatch, styles.colorSwatchRed]} />
                  <Text
                    style={[
                      styles.modeButtonText,
                      isRedSelected && styles.colorTextRedSelected,
                    ]}
                  >
                    RED
                  </Text>
                </View>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.modeButton,
                  isYellowSelected && styles.colorButtonYellowSelected,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => updateConfig({ player1Color: "yellow" })}
              >
                <View style={styles.colorChoiceInner}>
                  <View style={[styles.colorSwatch, styles.colorSwatchYellow]} />
                  <Text
                    style={[
                      styles.modeButtonText,
                      isYellowSelected && styles.colorTextYellowSelected,
                    ]}
                  >
                    YELLOW
                  </Text>
                </View>
              </Pressable>
            </View>

            <Text style={styles.hintText}>
              {config.gameMode === "bot"
                ? "Choose your block color vs the Bot. The bot automatically uses the other color."
                : "Choose the block color for Player 1. Player 2 automatically uses the other color."}
            </Text>
          </View>

          {/* PVP BOARD SELECTOR CARD */}
          {config.gameMode === "pvp" && (
            <View style={styles.card}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionPill}>
                  <Text style={styles.sectionPillText}>SELECT PVP BOARD</Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.boardsContainer}
              >
                {ALL_CAMPAIGN_LEVELS.map((level) => {
                  const isSelected = config.campaignLevelId === level.id;
                  return (
                    <Pressable
                      key={level.id}
                      style={({ pressed }) => [
                        styles.boardOptionCard,
                        isSelected && styles.boardOptionCardSelected,
                        pressed && styles.btnPressed,
                      ]}
                      onPress={() => updateConfig({ campaignLevelId: level.id })}
                    >
                      <BoardPreview level={level} size={80} />
                      <Text
                        style={[
                          styles.boardOptionName,
                          isSelected && styles.boardOptionTextSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {level.name}
                      </Text>
                      <Text
                        style={[
                          styles.boardOptionSize,
                          isSelected && styles.boardOptionSizeSelected,
                        ]}
                      >
                        {level.rows}×{level.cols}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GameSceneBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingCard: {
    backgroundColor: GAME_THEME.surface.card,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  loadingText: {
    color: GAME_THEME.text.primary,
    fontSize: 15,
    fontWeight: "800",
  },
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    zIndex: 10,
  },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: GAME_THEME.surface.card,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 9,
    shadowColor: GAME_THEME.surface.cardBevel,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    minHeight: 34,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: GAME_THEME.button.caramel.bg,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: GAME_THEME.button.caramel.border,
    borderBottomWidth: 3,
    borderBottomColor: GAME_THEME.button.caramel.bevel,
    zIndex: 20,
  },
  backText: {
    color: GAME_THEME.button.caramel.text,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  title: {
    color: GAME_THEME.text.primary,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1,
    includeFontPadding: false,
  },
  headerSpacer: {
    width: 66,
  },
  btnPressed: {
    transform: [{ translateY: 2 }],
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  card: {
    backgroundColor: GAME_THEME.surface.card,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    shadowColor: GAME_THEME.text.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionPill: {
    backgroundColor: GAME_THEME.button.espresso.bg,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 3,
    borderBottomColor: GAME_THEME.button.espresso.bevel,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
  },
  sectionPillText: {
    fontSize: 11,
    fontWeight: "900",
    color: GAME_THEME.text.onDark,
    letterSpacing: 1.2,
    includeFontPadding: false,
  },
  modeToggleRow: {
    flexDirection: "row",
    gap: 12,
  },
  modeButton: {
    flex: 1,
    backgroundColor: GAME_THEME.button.biscuit.bg,
    borderRadius: 16,
    paddingVertical: 13,
    borderWidth: 1.5,
    borderColor: GAME_THEME.button.biscuit.border,
    borderBottomWidth: 4,
    borderBottomColor: GAME_THEME.button.biscuit.bevel,
    alignItems: "center",
    justifyContent: "center",
  },
  modeButtonSelected: {
    backgroundColor: GAME_THEME.button.gold.bg,
    borderColor: GAME_THEME.button.gold.border,
    borderBottomColor: GAME_THEME.button.gold.bevel,
  },
  modeButtonText: {
    fontSize: 12.5,
    fontWeight: "900",
    color: GAME_THEME.text.secondary,
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  modeButtonTextSelected: {
    color: GAME_THEME.button.gold.text,
  },
  colorChoiceInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  colorSwatch: {
    width: 16,
    height: 16,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.card,
  },
  colorSwatchRed: {
    backgroundColor: GAME_THEME.player1.bg,
  },
  colorSwatchYellow: {
    backgroundColor: GAME_THEME.player2.bg,
  },
  colorButtonRedSelected: {
    backgroundColor: GAME_THEME.player1.bg,
    borderColor: GAME_THEME.player1.border,
    borderBottomColor: GAME_THEME.player1.bevel,
  },
  colorTextRedSelected: {
    color: GAME_THEME.player1.text,
  },
  colorButtonYellowSelected: {
    backgroundColor: GAME_THEME.player2.bg,
    borderColor: GAME_THEME.player2.border,
    borderBottomColor: GAME_THEME.player2.bevel,
  },
  colorTextYellowSelected: {
    color: GAME_THEME.player2.text,
  },
  hintText: {
    marginTop: 12,
    fontSize: 11.5,
    fontWeight: "600",
    color: GAME_THEME.text.secondary,
    textAlign: "center",
    lineHeight: 16,
  },
  boardsContainer: {
    gap: 10,
    paddingVertical: 4,
  },
  boardOptionCard: {
    width: 106,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderRadius: 16,
    padding: 8,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 3.5,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    alignItems: "center",
  },
  boardOptionCardSelected: {
    borderColor: GAME_THEME.button.gold.border,
    borderBottomColor: GAME_THEME.button.gold.bevel,
    backgroundColor: GAME_THEME.button.gold.bg,
  },
  previewContainer: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: EXTRUSION_THEME.board.canvasBg,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    overflow: "hidden",
  },
  boardOptionName: {
    color: GAME_THEME.text.primary,
    fontSize: 11,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 6,
    width: "100%",
    includeFontPadding: false,
  },
  boardOptionTextSelected: {
    color: GAME_THEME.button.gold.text,
  },
  boardOptionSize: {
    color: GAME_THEME.text.muted,
    fontSize: 9.5,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 2,
    includeFontPadding: false,
  },
  boardOptionSizeSelected: {
    color: GAME_THEME.text.secondary,
  },
});
