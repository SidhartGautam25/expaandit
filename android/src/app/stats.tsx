import React from "react";
import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useGameHistory } from "../hooks/useGameHistory";
import { GAME_THEME } from "../constants/theme";
import { formatPercent } from "../utils/formatting";
import { GameSceneBackground } from "../components/ui/GameSceneBackground";

export default function StatsScreen() {
  const router = useRouter();
  const { stats, loading, clearStats } = useGameHistory();

  if (loading) {
    return (
      <GameSceneBackground style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading statistics...</Text>
        </View>
      </GameSceneBackground>
    );
  }

  const historyList = stats.history || [];
  const lastThreeMatches = historyList.slice(0, 3);

  const winRate =
    stats.gamesPlayed > 0
      ? formatPercent(stats.player1Wins, stats.gamesPlayed)
      : "0%";

  // Average capture % across winning matches (falls back to levelStats if legacy history is empty)
  const wonMatches = historyList.filter(
    (m) => m.winner === 1 && typeof m.player1CapturePercent === "number"
  );
  const wonLevels = Object.values(stats.levelStats || {}).filter(
    (l) => l.bestCapturePercent > 0
  );
  const avgWinCapturePercent =
    wonMatches.length > 0
      ? Math.round(
          wonMatches.reduce((sum, m) => sum + m.player1CapturePercent, 0) /
            wonMatches.length
        )
      : wonLevels.length > 0
        ? Math.round(
            wonLevels.reduce((sum, l) => sum + l.bestCapturePercent, 0) /
              wonLevels.length
          )
        : 0;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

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

            <Text style={styles.title}>STATS & HISTORY</Text>

            <View style={styles.headerSpacer} />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* BATTLE RECORD CARD */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionPill}>
                <Text style={styles.sectionPillText}>BATTLE RECORD</Text>
              </View>
            </View>

            {/* Row 1: 3 Equal Stat Boxes */}
            <View style={styles.statsGrid}>
              <View style={[styles.statPod, styles.statPodBiscuit]}>
                <Text style={styles.statPodLabel}>GAMES PLAYED</Text>
                <Text style={styles.statPodValueDark}>{stats.gamesPlayed}</Text>
                <Text style={styles.statPodSubDark}>TOTAL</Text>
              </View>

              <View style={[styles.statPod, styles.statPodGold]}>
                <Text style={styles.statPodLabelDark}>WIN RATE</Text>
                <Text style={styles.statPodValueDark}>{winRate}</Text>
                <Text style={styles.statPodSubDark}>SUCCESS</Text>
              </View>

              <View style={[styles.statPod, styles.statPodWin]}>
                <Text style={styles.statPodLabelWin}>AVG WIN LAND</Text>
                <Text style={styles.statPodValueWin}>{avgWinCapturePercent}%</Text>
                <Text style={styles.statPodSubWin}>AVG CAPTURE</Text>
              </View>
            </View>

            {/* Row 2: 3 Equal Outcome Boxes (Victories, Losses, Draws) */}
            <View style={[styles.statsGrid, styles.statsGridLast]}>
              <View style={[styles.statPod, styles.statPodP1]}>
                <Text style={styles.statPodLabelP1}>VICTORIES</Text>
                <Text style={styles.statPodValueP1}>{stats.player1Wins}</Text>
                <Text style={styles.statPodSubP1}>YOU WON</Text>
              </View>

              <View style={[styles.statPod, styles.statPodP2]}>
                <Text style={styles.statPodLabelDark}>LOSSES</Text>
                <Text style={styles.statPodValueDark}>{stats.player2Wins}</Text>
                <Text style={styles.statPodSubDark}>OPPONENT</Text>
              </View>

              <View style={[styles.statPod, styles.statPodCaramel]}>
                <Text style={styles.statPodLabelCaramel}>DRAWS</Text>
                <Text style={styles.statPodValueCaramel}>{stats.draws}</Text>
                <Text style={styles.statPodSubCaramel}>TIED</Text>
              </View>
            </View>
          </View>

          {/* LAST 3 MATCHES CARD */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionPill}>
                <Text style={styles.sectionPillText}>LAST 3 MATCHES</Text>
              </View>
            </View>

            {lastThreeMatches.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No Matches Yet</Text>
                <Text style={styles.emptySub}>
                  Play a match to see your latest 3 battle results here!
                </Text>
              </View>
            ) : (
              <View style={styles.historyList}>
                {lastThreeMatches.map((match, idx) => {
                  const isWin = match.winner === 1;
                  const isLoss = match.winner === 2;
                  const dateStr = new Date(match.timestamp).toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <View key={match.id || idx} style={styles.matchTile}>
                      <View style={styles.matchTopRow}>
                        <View style={styles.matchTitleGroup}>
                          <Text style={styles.matchLevelName} numberOfLines={1}>
                            {match.levelName}
                          </Text>
                          <View style={styles.modeTag}>
                            <Text style={styles.modeTagText}>
                              {match.gameMode === "pvp" ? "PVP" : "VS BOT"}
                            </Text>
                          </View>
                        </View>

                        <View
                          style={[
                            styles.resultBadge,
                            isWin
                              ? styles.resultWin
                              : isLoss
                                ? styles.resultLoss
                                : styles.resultDraw,
                          ]}
                        >
                          <Text
                            style={[
                              styles.resultText,
                              isWin
                                ? styles.resultTextWin
                                : isLoss
                                  ? styles.resultTextLoss
                                  : styles.resultTextDraw,
                            ]}
                          >
                            {isWin ? "VICTORY" : isLoss ? "DEFEAT" : "DRAW"}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.matchBottomRow}>
                        <View style={styles.matchScoresWrap}>
                          <View style={styles.scoreChipP1}>
                            <Text style={styles.scoreChipTextP1}>
                              {match.gameMode === "pvp" ? "P1" : "You"} {match.player1Score}
                            </Text>
                          </View>
                          <Text style={styles.matchVs}>vs</Text>
                          <View style={styles.scoreChipP2}>
                            <Text style={styles.scoreChipTextP2}>
                              {match.player2Score} {match.gameMode === "pvp" ? "P2" : "BOT"}
                            </Text>
                          </View>
                          <View style={styles.captureChip}>
                            <Text style={styles.captureChipText}>
                              {match.player1CapturePercent}% Land
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.matchDate}>{dateStr}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* RESET DATA BUTTON */}
          {stats.gamesPlayed > 0 && (
            <Pressable
              style={({ pressed }) => [styles.clearButton, pressed && styles.btnPressed]}
              onPress={clearStats}
            >
              <Text style={styles.clearText}>RESET MATCH HISTORY</Text>
            </Pressable>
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
  statsGrid: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 10,
  },
  statsGridLast: {
    marginBottom: 0,
  },
  statPod: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 1.5,
    borderBottomWidth: 4,
  },
  statPodBiscuit: {
    backgroundColor: GAME_THEME.surface.cardInner,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomColor: GAME_THEME.surface.cardBevel,
  },
  statPodGold: {
    backgroundColor: GAME_THEME.button.gold.bg,
    borderColor: GAME_THEME.button.gold.border,
    borderBottomColor: GAME_THEME.button.gold.bevel,
  },
  statPodWin: {
    backgroundColor: GAME_THEME.badge.winBg,
    borderColor: GAME_THEME.badge.winBorder,
    borderBottomColor: GAME_THEME.badge.winBevel,
  },
  statPodP1: {
    backgroundColor: GAME_THEME.player1.bg,
    borderColor: GAME_THEME.player1.border,
    borderBottomColor: GAME_THEME.player1.bevel,
  },
  statPodP2: {
    backgroundColor: GAME_THEME.player2.bg,
    borderColor: GAME_THEME.player2.border,
    borderBottomColor: GAME_THEME.player2.bevel,
  },
  statPodCaramel: {
    backgroundColor: GAME_THEME.button.caramel.bg,
    borderColor: GAME_THEME.button.caramel.border,
    borderBottomColor: GAME_THEME.button.caramel.bevel,
  },
  statPodLabel: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.text.muted,
    letterSpacing: 0.6,
    marginBottom: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  statPodLabelDark: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    letterSpacing: 0.6,
    marginBottom: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  statPodLabelWin: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.badge.winText,
    letterSpacing: 0.6,
    marginBottom: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  statPodLabelP1: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.player1.label,
    letterSpacing: 0.6,
    marginBottom: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  statPodLabelCaramel: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.button.caramel.text,
    letterSpacing: 0.6,
    marginBottom: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  statPodValueDark: {
    fontSize: 24,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    includeFontPadding: false,
  },
  statPodValueWin: {
    fontSize: 24,
    fontWeight: "900",
    color: GAME_THEME.badge.winText,
    includeFontPadding: false,
  },
  statPodValueP1: {
    fontSize: 24,
    fontWeight: "900",
    color: GAME_THEME.player1.text,
    includeFontPadding: false,
  },
  statPodValueCaramel: {
    fontSize: 24,
    fontWeight: "900",
    color: GAME_THEME.button.caramel.text,
    includeFontPadding: false,
  },
  statPodSubDark: {
    fontSize: 8.5,
    fontWeight: "800",
    color: GAME_THEME.text.secondary,
    marginTop: 3,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  statPodSubWin: {
    fontSize: 8.5,
    fontWeight: "800",
    color: GAME_THEME.badge.winText,
    marginTop: 3,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  statPodSubP1: {
    fontSize: 8.5,
    fontWeight: "800",
    color: GAME_THEME.player1.label,
    marginTop: 3,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  statPodSubCaramel: {
    fontSize: 8.5,
    fontWeight: "800",
    color: GAME_THEME.button.caramel.text,
    marginTop: 3,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  emptyBox: {
    backgroundColor: GAME_THEME.surface.cardInner,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 4,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
  },
  emptySub: {
    fontSize: 12,
    fontWeight: "600",
    color: GAME_THEME.text.secondary,
    textAlign: "center",
  },
  historyList: {
    gap: 10,
  },
  matchTile: {
    backgroundColor: GAME_THEME.surface.cardInner,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 3.5,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    padding: 12,
    gap: 8,
  },
  matchTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  matchTitleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  matchLevelName: {
    color: GAME_THEME.text.primary,
    fontSize: 14,
    fontWeight: "900",
    flexShrink: 1,
    includeFontPadding: false,
  },
  modeTag: {
    backgroundColor: GAME_THEME.badge.tagBg,
    borderWidth: 1,
    borderColor: GAME_THEME.badge.tagBorder,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  modeTagText: {
    fontSize: 9,
    fontWeight: "900",
    color: GAME_THEME.badge.tagText,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  resultBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  resultWin: {
    backgroundColor: GAME_THEME.badge.winBg,
    borderColor: GAME_THEME.badge.winBorder,
  },
  resultLoss: {
    backgroundColor: GAME_THEME.badge.lossBg,
    borderColor: GAME_THEME.badge.lossBorder,
  },
  resultDraw: {
    backgroundColor: GAME_THEME.badge.drawBg,
    borderColor: GAME_THEME.badge.drawBorder,
  },
  resultText: {
    fontSize: 9.5,
    fontWeight: "900",
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  resultTextWin: {
    color: GAME_THEME.badge.winText,
  },
  resultTextLoss: {
    color: GAME_THEME.badge.lossText,
  },
  resultTextDraw: {
    color: GAME_THEME.badge.drawText,
  },
  matchBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  matchScoresWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
  },
  scoreChipP1: {
    backgroundColor: GAME_THEME.player1.bg,
    borderWidth: 1,
    borderColor: GAME_THEME.player1.border,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 9,
  },
  scoreChipTextP1: {
    fontSize: 10.5,
    fontWeight: "900",
    color: GAME_THEME.player1.text,
    includeFontPadding: false,
  },
  matchVs: {
    fontSize: 10,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    includeFontPadding: false,
  },
  scoreChipP2: {
    backgroundColor: GAME_THEME.player2.bg,
    borderWidth: 1,
    borderColor: GAME_THEME.player2.border,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 9,
  },
  scoreChipTextP2: {
    fontSize: 10.5,
    fontWeight: "900",
    color: GAME_THEME.player2.text,
    includeFontPadding: false,
  },
  captureChip: {
    backgroundColor: GAME_THEME.surface.card,
    borderWidth: 1,
    borderColor: GAME_THEME.surface.cardBorder,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 9,
  },
  captureChipText: {
    fontSize: 10,
    fontWeight: "800",
    color: GAME_THEME.text.secondary,
    includeFontPadding: false,
  },
  matchDate: {
    fontSize: 10,
    fontWeight: "700",
    color: GAME_THEME.text.muted,
    includeFontPadding: false,
  },
  clearButton: {
    backgroundColor: GAME_THEME.button.red.bg,
    borderWidth: 1.5,
    borderColor: GAME_THEME.button.red.border,
    borderBottomWidth: 4.5,
    borderBottomColor: GAME_THEME.button.red.bevel,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 2,
  },
  clearText: {
    color: GAME_THEME.button.red.text,
    fontSize: 12.5,
    fontWeight: "900",
    letterSpacing: 1,
    includeFontPadding: false,
  },
});
