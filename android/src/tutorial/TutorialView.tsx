import React, { useState } from "react";
import { StyleSheet, View, Text, Pressable, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GameSceneBackground } from "../components/ui/GameSceneBackground";
import { GridBoard } from "../components/grid/GridBoard";
import { CliboGuide } from "./CliboGuide";
import { TUTORIAL_PLAYER_COLORS, useTutorialEngine } from "./useTutorialEngine";

interface TutorialViewProps {
  onComplete: () => void;
  onLeave: () => void;
}

export function TutorialView({ onComplete, onLeave }: TutorialViewProps) {
  const [boardAreaHeight, setBoardAreaHeight] = useState(0);
  const { height: screenHeight } = useWindowDimensions();
  const isCompact = screenHeight < 740;

  const engine = useTutorialEngine(onComplete);

  return (
    <GameSceneBackground>
      <SafeAreaView style={styles.safeArea}>
        {/* Top Stage 0 Header matching Scorecard theme */}
        <View style={[styles.headerWrapper, isCompact && styles.headerWrapperCompact]}>
          <View style={styles.headerCard}>
            <View style={styles.headerLeft}>
              <Text style={styles.stageTitle}>Stage 0</Text>
              <View style={styles.divider} />
              <View style={styles.legendRow}>
                <View style={styles.legendPillP1}>
                  <Text style={styles.legendPillTextP1}>You</Text>
                </View>
                <Text style={styles.vsText}>vs</Text>
                <View style={styles.legendPillP2}>
                  <Text style={styles.legendPillTextP2}>BOT</Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={onLeave}
              style={({ pressed }) => [styles.leavePillBtn, pressed && styles.leavePillPressed]}
            >
              <Text style={styles.leavePillText}>LEAVE</Text>
            </Pressable>
          </View>
        </View>

        <CliboGuide
          stepNumber={engine.currentStepIndex + 1}
          totalSteps={engine.totalSteps}
          badgeLabel={engine.currentStep.badgeLabel}
          title={engine.displayTitle}
          message={engine.displayMessage}
          expression={engine.displayExpression}
          stepCompleted={engine.stepCompleted}
          isWarning={engine.warningMessage !== null}
          canGoPrev={engine.canGoPrev}
          canGoNext={engine.canGoNext}
          isLastStep={engine.isLastStep}
          onPrev={engine.prevStep}
          onNext={engine.advanceStep}
          onRetryStep={engine.resetStep}
          compact={isCompact}
        />

        {/* Actual 10×6 Game Board */}
        <View
          style={styles.boardContainer}
          onLayout={(e) => setBoardAreaHeight(e.nativeEvent.layout.height)}
        >
          <GridBoard
            key={`tut-board-${engine.currentStepIndex}-${engine.stepAttempt}`}
            board={engine.board}
            legalMoves={engine.legalMoves}
            onTileTap={engine.handleSpawn}
            onSpawn={engine.handleSpawn}
            onExtrude={engine.handleExtrude}
            onMoveBlock={() => {}}
            disabled={engine.stepCompleted}
            lastBotMoves={[]}
            recentMoves={engine.recentMoves}
            activePlayer={1}
            turn={engine.turn}
            gameMode="bot"
            player1ColorHex={TUTORIAL_PLAYER_COLORS.player1}
            player2ColorHex={TUTORIAL_PLAYER_COLORS.player2}
            availableHeight={boardAreaHeight}
            layoutDensity={isCompact ? "compact" : "normal"}
          />
        </View>
      </SafeAreaView>
    </GameSceneBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerWrapper: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 2,
    flexShrink: 0,
  },
  headerWrapperCompact: {
    paddingHorizontal: 10,
    paddingTop: 3,
    paddingBottom: 0,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF6DC",
    borderWidth: 1.5,
    borderColor: "#C6905D",
    borderBottomWidth: 3.5,
    borderBottomColor: "#BA8253",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: "#BA8253",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  stageTitle: {
    fontSize: 13.5,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  divider: {
    width: 1.5,
    height: 20,
    backgroundColor: "#C6905D",
    marginHorizontal: 8,
    borderRadius: 1,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendPillP1: {
    backgroundColor: "#F45338",
    borderWidth: 1.5,
    borderColor: "#D03B20",
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 12,
  },
  legendPillTextP1: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#FFF5DD",
    includeFontPadding: false,
  },
  vsText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  legendPillP2: {
    backgroundColor: "#FBCB4C",
    borderWidth: 1.5,
    borderColor: "#D6A327",
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 12,
  },
  legendPillTextP2: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  leavePillBtn: {
    backgroundColor: "#EAA866",
    borderWidth: 1.5,
    borderColor: "#C48248",
    borderBottomWidth: 2.5,
    borderBottomColor: "#965222",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  leavePillPressed: {
    transform: [{ translateY: 1 }],
  },
  leavePillText: {
    fontSize: 10.5,
    fontWeight: "900",
    color: "#4A1E00",
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  boardContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 0,
    paddingBottom: 10,
  },
});
