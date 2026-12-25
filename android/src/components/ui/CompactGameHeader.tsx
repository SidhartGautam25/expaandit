import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { Player } from "../../types/game";
import { formatPercent } from "../../utils/formatting";
import { EXTRUSION_THEME } from "../../constants/theme/extrusionTheme";

interface CompactGameHeaderProps {
  levelNumber: number;
  stageName?: string;
  player1Score: number;
  player2Score: number;
  totalBoxes: number;
  activePlayer: Player;
  tapsRemaining: number;
  isBotThinking: boolean;
  winner: Player | "draw" | null;
  gameMode: "bot" | "pvp";
  player1ColorHex?: string;
  player2ColorHex?: string;
  density?: "normal" | "compact" | "tight";
}

export function CompactGameHeader({
  levelNumber,
  player1Score,
  player2Score,
  totalBoxes,
  activePlayer,
  tapsRemaining,
  isBotThinking,
  winner,
  gameMode,
  player1ColorHex = EXTRUSION_THEME.player1.primary,
  density = "normal",
}: CompactGameHeaderProps) {
  const isSwappedColors = player1ColorHex === EXTRUSION_THEME.player2.primary;
  const isBotMode = gameMode === "bot";
  const p1Percent = formatPercent(player1Score, totalBoxes);
  const p2Percent = formatPercent(player2Score, totalBoxes);

  // Turn status
  let turnStatusText = "";
  if (winner) {
    if (winner === 1) turnStatusText = isBotMode ? "YOU WON! 🏆" : "P1 WON! 🏆";
    else if (winner === 2) turnStatusText = isBotMode ? "BOT WON 💀" : "P2 WON! 🏆";
    else turnStatusText = "DRAW! 🤝";
  } else if (isBotThinking) {
    turnStatusText = "Thinking…";
  } else {
    const actionWord = tapsRemaining === 1 ? "action" : "actions";
    turnStatusText = isBotMode
      ? activePlayer === 1
        ? `${tapsRemaining} ${actionWord}`
        : "Bot turn"
      : `P${activePlayer}: ${tapsRemaining} ${actionWord}`;
  }

  const isP1Active = activePlayer === 1 && !winner && !isBotThinking;
  const isP2Active =
    activePlayer === 2 && !winner && (isBotMode ? isBotThinking : true);

  const isCompact = density === "compact";
  const isTight = density === "tight";

  return (
    <View style={styles.cardWrapper}>
      <View
        style={[
          styles.card,
          isCompact && styles.cardCompact,
          isTight && styles.cardTight,
        ]}
      >
        <View style={styles.container}>
          {/* Left: Stage Info (only Stage X) */}
          <View style={styles.stageBlock}>
            <Text
              style={[
                styles.stageTitle,
                isCompact && styles.stageTitleCompact,
                isTight && styles.stageTitleTight,
              ]}
              numberOfLines={1}
            >
              Stage {levelNumber}
            </Text>
          </View>

          {/* Vertical Divider */}
          <View style={styles.divider} />

          {/* Center: Territory Scores */}
          <View style={styles.scoresSection}>
            <View
              style={[
                styles.scorePill,
                isSwappedColors ? styles.scorePillP2 : styles.scorePillP1,
                isP1Active && (isSwappedColors ? styles.activeP2Border : styles.activeP1Border),
              ]}
            >
              <Text style={isSwappedColors ? styles.playerLabelP2 : styles.playerLabelP1}>
                {isBotMode ? "You" : "P1"}
              </Text>
              <Text style={isSwappedColors ? styles.scoreValP2 : styles.scoreValP1}>
                {player1Score}
              </Text>
              <Text style={isSwappedColors ? styles.percentTextP2 : styles.percentTextP1}>
                {p1Percent}
              </Text>
            </View>

            <Text style={styles.vsText}>vs</Text>

            <View
              style={[
                styles.scorePill,
                isSwappedColors ? styles.scorePillP1 : styles.scorePillP2,
                isP2Active && (isSwappedColors ? styles.activeP1Border : styles.activeP2Border),
              ]}
            >
              <Text style={isSwappedColors ? styles.percentTextP1 : styles.percentTextP2}>
                {p2Percent}
              </Text>
              <Text style={isSwappedColors ? styles.scoreValP1 : styles.scoreValP2}>
                {player2Score}
              </Text>
              <Text style={isSwappedColors ? styles.playerLabelP1 : styles.playerLabelP2}>
                {isBotMode ? "BOT" : "P2"}
              </Text>
            </View>
          </View>

          {/* Right: Turn / Actions Info (harmonized with scorecard theme) */}
          <View style={styles.turnBlock}>
            <View
              style={[
                styles.turnPill,
                winner !== null && styles.turnPillWinner,
              ]}
            >
              {!winner && (
                <View
                  style={[
                    styles.turnDot,
                    isBotThinking && styles.turnDotBot,
                  ]}
                />
              )}
              <Text
                style={[
                  styles.turnText,
                  winner !== null && styles.turnTextWinner,
                ]}
                numberOfLines={1}
              >
                {turnStatusText}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    width: "100%",
  },
  card: {
    backgroundColor: "#FFF6DC",
    borderWidth: 1.5,
    borderColor: "#C6905D",
    borderBottomWidth: 3.5,
    borderBottomColor: "#BA8253",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    shadowColor: "#BA8253",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardCompact: {
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 17,
  },
  cardTight: {
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 14,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stageBlock: {
    flexShrink: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  stageTitle: {
    fontSize: 13.5,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
    lineHeight: 18,
  },
  stageTitleCompact: {
    fontSize: 12.5,
    lineHeight: 16,
  },
  stageTitleTight: {
    fontSize: 11.5,
    lineHeight: 14,
  },
  divider: {
    width: 1.5,
    height: 24,
    backgroundColor: "#C6905D",
    marginHorizontal: 8,
    borderRadius: 1,
  },
  scoresSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  scorePillP1: {
    backgroundColor: "#F45338",
    borderWidth: 1.5,
    borderColor: "#D03B20",
  },
  activeP1Border: {
    borderColor: "#B92B14",
    borderWidth: 1.5,
  },
  playerLabelP1: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#FFF5DD",
    includeFontPadding: false,
  },
  scoreValP1: {
    fontSize: 15,
    fontWeight: "900",
    color: "#FFFFFF",
    includeFontPadding: false,
  },
  percentTextP1: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFF5DD",
    opacity: 0.95,
    includeFontPadding: false,
  },
  scorePillP2: {
    backgroundColor: "#FBCB4C",
    borderWidth: 1.5,
    borderColor: "#D6A327",
  },
  activeP2Border: {
    borderColor: "#B07E0A",
    borderWidth: 1.5,
  },
  percentTextP2: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2E1B0E",
    opacity: 0.95,
    includeFontPadding: false,
  },
  scoreValP2: {
    fontSize: 15,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  playerLabelP2: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  vsText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#2E1B0E",
    marginHorizontal: 2,
    includeFontPadding: false,
  },
  turnBlock: {
    flexShrink: 0,
    alignItems: "flex-end",
    justifyContent: "center",
    marginLeft: 4,
  },
  turnPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF2D2",
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#C6905D",
    gap: 5,
  },
  turnPillWinner: {
    backgroundColor: "#DCFCE7",
    borderColor: "#86EFAC",
  },
  turnDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#E53935",
  },
  turnDotBot: {
    backgroundColor: "#F59E0B",
  },
  turnText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  turnTextWinner: {
    color: "#15803D",
  },
});
