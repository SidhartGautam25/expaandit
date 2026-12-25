import React from "react";
import { DimensionValue, StyleSheet, Text, View, Pressable, Modal, Image, useWindowDimensions, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useGameSession } from "../hooks/useGameSession";
import { GridBoard } from "../components/grid/GridBoard";
import { ScoreBoard } from "../components/ui/ScoreBoard";
import { ResourceBar } from "../components/ui/ResourceBar";
import { PowerBar } from "../components/ui/PowerBar";
import { LEVEL_REGISTRY } from "../constants/levels";
import {
  COLORS,
  GAME_SCENE,
  EXTRUSION_THEME,
  PLAYER_CAPTURE_COLORS,
  STAR_UI,
  CROWN_UI,
  MODAL_OUTCOME,
  MODAL_UI,
  getP2VictoryTitleColors,
  palette,
} from "../constants/theme";
import { APP_NAME } from "../constants/app";
import {
  MAX_CAMPAIGN_NUMBER,
  normalizeCampaignLevelId,
} from "../registries/campaignLevels";
import { parseRouteParam, parseRouteGameMode } from "../utils/routeParams";
import { GameSceneBackground } from "../components/ui/GameSceneBackground";
import { AppLoadingScreen } from "../components/ui/AppLoadingScreen";
import { GameHeaderBar } from "../components/ui/GameHeaderBar";
import { CompactGameHeader } from "../components/ui/CompactGameHeader";
import { useGameFonts } from "../hooks/useGameFonts";
import { getGameLayoutDensity } from "../utils/gameLayoutDensity";
import { GAME_TYPOGRAPHY } from "../constants/theme";
import { clearSessionSnapshot } from "../services/sessionStorage";
import { TutorialView } from "../tutorial/TutorialView";
import { useCampaignProgress } from "../hooks/useCampaignProgress";
import { useGameConfig } from "../hooks/useGameConfig";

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

const VICTORY_MASCOTS = require("../../assets/home/character.png");
const DEFEAT_MASCOTS = require("../../assets/game/defeat-mascots.png");

interface ConfettiPiece {
  color: string;
  size: number;
  left: DimensionValue;
  top: DimensionValue;
  rotate: string;
}

// Crisp themed confetti blocks matching Red, Gold, Slate Blue, Green & Caramel
const CONFETTI_PIECES: ConfettiPiece[] = [
  { color: "#F45338", size: 12, left: "8%", top: "-4%", rotate: "-18deg" },
  { color: "#FBCB4C", size: 13, left: "86%", top: "-3%", rotate: "22deg" },
  { color: "#4C81A1", size: 11, left: "20%", top: "-9%", rotate: "14deg" },
  { color: "#34D399", size: 12, left: "74%", top: "-10%", rotate: "-26deg" },
  { color: "#EAA866", size: 10, left: "46%", top: "-7%", rotate: "8deg" },
  { color: "#F45338", size: 10, left: "63%", top: "-12%", rotate: "32deg" },
  { color: "#FBCB4C", size: 11, left: "33%", top: "-2%", rotate: "-10deg" },
];

function ConfettiBurst() {
  return (
    <View style={styles.confettiContainer} pointerEvents="none">
      {CONFETTI_PIECES.map((piece, idx) => (
        <View
          key={idx}
          style={[
            styles.confettiParticle,
            {
              width: piece.size,
              height: piece.size,
              backgroundColor: piece.color,
              left: piece.left,
              top: piece.top,
              transform: [{ rotate: piece.rotate }],
            },
          ]}
        />
      ))}
    </View>
  );
}

// 3D Cartoon Star component
function ThreeDStar({ active, large }: { active: boolean; large?: boolean }) {
  if (!active) {
    return (
      <View style={[styles.starContainer, large && styles.starContainerLarge]}>
        {/* Dark empty star shadow */}
        <Text style={[styles.starBase, large && styles.starBaseLarge, styles.starBaseInactiveExtrusion]}>★</Text>
        <Text style={[styles.starBase, large && styles.starBaseLarge, styles.starBaseInactiveOutline]}>★</Text>
        <Text style={[styles.starBase, large && styles.starBaseLarge, styles.starBaseInactive]}>★</Text>
      </View>
    );
  }

  return (
    <View style={[styles.starContainer, large && styles.starContainerLarge]}>
      {/* 3D Extrusion Shadow */}
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.shadow, transform: [{ translateY: 4 }, { translateX: 1 }] }]}>★</Text>
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.shadow, transform: [{ translateY: 3 }, { translateX: 1 }] }]}>★</Text>
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.shadow, transform: [{ translateY: 2 }, { translateX: 1 }] }]}>★</Text>
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.outline, transform: [{ translateY: 1 }, { translateX: 0 }, { scale: 1.08 }] }]}>★</Text>
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.active, transform: [{ translateY: 0 }, { translateX: 0 }] }]}>★</Text>
      <Text style={[styles.starBase, large && styles.starBaseLarge, { color: STAR_UI.activeHighlight, transform: [{ translateY: -1 }, { translateX: -1 }, { scale: 0.85 }] }]}>★</Text>
    </View>
  );
}

// 3D Title Component
function ThreeDTitle({
  text,
  color = STAR_UI.active,
  shadowColor = STAR_UI.shadow,
  outlineColor = STAR_UI.outline,
  large,
}: {
  text: string;
  color?: string;
  shadowColor?: string;
  outlineColor?: string;
  large?: boolean;
}) {
  const base = [styles.titleTextBase, large && styles.titleTextBaseLarge];
  return (
    <View style={[styles.titleContainer, large && styles.titleContainerLarge]}>
      {/* Extrusion */}
      <Text style={[...base, { color: shadowColor, transform: [{ translateY: 4 }, { translateX: 1 }] }]}>{text}</Text>
      <Text style={[...base, { color: shadowColor, transform: [{ translateY: 3 }, { translateX: 1 }] }]}>{text}</Text>
      <Text style={[...base, { color: shadowColor, transform: [{ translateY: 2 }, { translateX: 1 }] }]}>{text}</Text>

      {/* Outline */}
      <Text style={[...base, { color: outlineColor, transform: [{ translateY: 1 }, { translateX: 0 }, { scale: 1.05 }] }]}>{text}</Text>

      {/* Main Body */}
      <Text style={[...base, { color: color, transform: [{ translateY: 0 }, { translateX: 0 }] }]}>{text}</Text>

      {/* Shiny Overlay */}
      <Text style={[...base, { color: palette.amber[50], opacity: 0.25, transform: [{ translateY: -1 }, { translateX: -1 }, { scale: 0.95 }] }]}>{text}</Text>
    </View>
  );
}

// 3D Crown Component
function ThreeDCrown() {
  return (
    <View style={styles.crownContainer}>
      {/* Crown Extrusion/Outline */}
      <Text style={[styles.crownEmojiBase, { color: CROWN_UI.outline, transform: [{ translateY: 4 }, { translateX: 1 }] }]}>👑</Text>
      <Text style={[styles.crownEmojiBase, { color: CROWN_UI.outline, transform: [{ translateY: 3 }, { translateX: 1 }] }]}>👑</Text>
      {/* Main Crown */}
      <Text style={styles.crownEmojiBase}>👑</Text>
    </View>
  );
}

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    resume?: string;
    levelId?: string;
    level?: string;
    gameMode?: string;
  }>();
  const { completeCampaignLevel } = useCampaignProgress();
  const { updateConfig } = useGameConfig();

  const isResume = params.resume === "true" || parseRouteParam(params.resume) === "true";
  const startupLevelIdRaw = parseRouteParam(params.levelId) ?? parseRouteParam(params.level);
  const startupLevelId = startupLevelIdRaw
    ? normalizeCampaignLevelId(startupLevelIdRaw)
    : undefined;
  const startupGameMode = parseRouteGameMode(params.gameMode);
  const fontsLoaded = useGameFonts();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isTablet = screenWidth >= 768;
  const {
    board,
    activePlayer,
    scores,
    winner,
    isBotThinking,
    timer,
    handleTileTap,
    handleSpawn,
    handleExtrude,
    handleMoveBlock,
    legalMoves,
    handleTileLongPress,
    resetGame,
    handleUndo,
    canUndo,
    config,
    gameMode,
    turn,
    lastBotMoves,
    recentMoves,
    players,
    selectedPower,
    targetingMode,
    powerMessage,
    activatePower,
    cancelPowerTargeting,
    level,
    totalBoxes,
    configLoading,
    loadLevel,
    player1ColorHex,
    player2ColorHex,
  } = useGameSession({ isResume, startupLevelId, startupGameMode });

  const [showWinnerModal, setShowWinnerModal] = React.useState(false);
  const [showLeaveModal, setShowLeaveModal] = React.useState(false);
  const [boardAreaHeight, setBoardAreaHeight] = React.useState(0);

  React.useEffect(() => {
    if (winner !== null) {
      setShowWinnerModal(true);
    } else {
      setShowWinnerModal(false);
    }
  }, [winner]);

  if (configLoading || !board || !fontsLoaded) {
    return <AppLoadingScreen message={`Loading ${level.name}...`} />;
  }

  if (level.campaignNumber === 0) {
    return (
      <TutorialView
        onComplete={async () => {
          await completeCampaignLevel("campaign-0");
          await updateConfig({ campaignLevelId: "campaign-1" });
          loadLevel("campaign-1");
          router.replace({
            pathname: "/game",
            params: { levelId: "campaign-1", gameMode: "bot" },
          });
        }}
        onLeave={async () => {
          await clearSessionSnapshot();
          router.replace("/");
        }}
      />
    );
  }

  const activePlayerState = activePlayer === 1 ? players.player1 : players.player2;
  const isInteractionDisabled =
    winner !== null || (activePlayer === 2 && gameMode === "bot");
  const layoutDensity = getGameLayoutDensity(screenHeight, level.rows, level.cols);
  const isCompactLayout = layoutDensity !== "normal";
  const isTightLayout = layoutDensity === "tight";

  const excludedBoxId =
    turn.tapsRemaining < turn.tapsPerTurn ? turn.firstTapBoxId : null;

  const renderEndGameModal = () => {
    if (winner === null) return null;

    const isBotMode = gameMode === "bot";
    const currentCampaignNumber = level.campaignNumber;
    const hasNextLevel =
      isBotMode &&
      currentCampaignNumber > 0 &&
      currentCampaignNumber < MAX_CAMPAIGN_NUMBER;

    let modalTitle = "";
    let modalSubtitle = "";
    let buttonText = "NEXT LEVEL";
    let onButtonPress = () => { };

    let bannerText = "";
    let isVictory = false;

    let bannerBg: string = MODAL_OUTCOME.draw.bannerBg;
    let bannerBorder: string = MODAL_OUTCOME.draw.bannerBorder;
    let bannerTextColor: string = MODAL_OUTCOME.draw.bannerText;
    let modalColor: string = MODAL_OUTCOME.draw.accent;
    let titleColor: string = MODAL_OUTCOME.draw.titleColor ?? MODAL_OUTCOME.draw.accent;
    let titleShadow: string = MODAL_OUTCOME.draw.titleShadow ?? MODAL_OUTCOME.draw.accent;
    let titleOutline: string = MODAL_OUTCOME.draw.titleOutline ?? MODAL_OUTCOME.draw.accent;

    const p1Percent = totalBoxes > 0 ? Math.round((scores.player1 / totalBoxes) * 100) : 0;
    const p2Percent = totalBoxes > 0 ? Math.round((scores.player2 / totalBoxes) * 100) : 0;

    if (winner === 1) {
      if (isBotMode) {
        const o = MODAL_OUTCOME.botVictory;
        modalTitle = "VICTORY!";
        bannerText = "YOU CRUSHED IT!";
        bannerBg = o.bannerBg;
        bannerBorder = o.bannerBorder;
        bannerTextColor = o.bannerText;
        modalColor = o.accent;
        titleColor = o.titleColor;
        titleShadow = o.titleShadow;
        titleOutline = o.titleOutline;
        isVictory = true;

        if (currentCampaignNumber > 0) {
          modalSubtitle = `You successfully completed Stage ${currentCampaignNumber}: ${level.name}!`;
          if (hasNextLevel) {
            buttonText = "NEXT LEVEL  ❯";
            onButtonPress = () => {
              setShowWinnerModal(false);
              const nextLevelId = `campaign-${currentCampaignNumber + 1}`;
              router.setParams({ levelId: nextLevelId, level: nextLevelId });
              loadLevel(nextLevelId);
            };
          } else {
            modalSubtitle = `Incredible job! You have conquered the entire ${APP_NAME} campaign!`;
            buttonText = "RETURN TO HOME  ❯";
            onButtonPress = () => {
              setShowWinnerModal(false);
              router.replace("/");
            };
          }
        } else {
          modalSubtitle = "You won the match!";
          buttonText = "PLAY AGAIN  ❯";
          onButtonPress = () => {
            setShowWinnerModal(false);
            resetGame();
          };
        }
      } else {
        const o = MODAL_OUTCOME.p1Victory;
        modalTitle = "VICTORY!";
        bannerText = "PLAYER 1 WINS!";
        bannerBg = o.bannerBg;
        bannerBorder = o.bannerBorder;
        bannerTextColor = o.bannerText;
        modalColor = o.accent;
        titleColor = o.titleColor;
        titleShadow = o.titleShadow;
        titleOutline = o.titleOutline;
        modalSubtitle = `Player 1 claimed victory with ${scores.player1} claimed boxes!`;
        buttonText = "PLAY AGAIN  ❯";
        onButtonPress = () => {
          setShowWinnerModal(false);
          resetGame();
        };
      }
    } else if (winner === 2) {
      if (isBotMode) {
        const o = MODAL_OUTCOME.botDefeat;
        modalTitle = "DEFEAT";
        bannerText = "THE BOT WON!";
        bannerBg = o.bannerBg;
        bannerBorder = o.bannerBorder;
        bannerTextColor = o.bannerText;
        modalColor = o.accent;
        titleColor = o.titleColor;
        titleShadow = o.titleShadow;
        titleOutline = o.titleOutline;
        modalSubtitle = "The bot outsmarted you this time. Keep trying to claim the next stage!";
        buttonText = "RETRY LEVEL  ❯";
        onButtonPress = () => {
          setShowWinnerModal(false);
          resetGame();
        };
      } else {
        const o = MODAL_OUTCOME.p2Victory;
        const p2Title = getP2VictoryTitleColors(player2ColorHex);
        modalTitle = "VICTORY!";
        bannerText = "PLAYER 2 WINS!";
        bannerBg = o.bannerBg;
        bannerBorder = o.bannerBorder;
        bannerTextColor = o.bannerText;
        modalColor = o.accent;
        titleColor = p2Title.titleColor;
        titleShadow = p2Title.titleShadow;
        titleOutline = p2Title.titleOutline;
        modalSubtitle = `Player 2 claimed victory with ${scores.player2} claimed boxes!`;
        buttonText = "PLAY AGAIN  ❯";
        onButtonPress = () => {
          setShowWinnerModal(false);
          resetGame();
        };
      }
    } else {
      const o = MODAL_OUTCOME.draw;
      modalTitle = "DRAW";
      bannerText = "EQUAL TERRITORY!";
      bannerBg = o.bannerBg;
      bannerBorder = o.bannerBorder;
      bannerTextColor = o.bannerText;
      modalColor = o.accent;
      titleColor = o.titleColor ?? o.accent;
      titleShadow = o.titleShadow ?? o.accent;
      titleOutline = o.titleOutline ?? o.accent;
      modalSubtitle = "It's a complete tie! You both claimed equal territory.";
      buttonText = "PLAY AGAIN  ❯";
      onButtonPress = () => {
        setShowWinnerModal(false);
        resetGame();
      };
    }

    let numStars = 0;
    let starMessage = "";
    if (isVictory) {
      if (p1Percent > 85) {
        numStars = 3;
        starMessage = "PERFECT VICTORY! YOU CRUSHED IT!";
      } else if (p1Percent > 65) {
        numStars = 2;
        starMessage = "GREAT JOB! SOLID STRATEGY!";
      } else {
        numStars = 1;
        starMessage = "STAGE CLEARED! WELL PLAYED!";
      }
    }

    const showMascots = winner === 1 || winner === 2; // skip mascots on a draw
    const mascotSource = isVictory ? VICTORY_MASCOTS : DEFEAT_MASCOTS;

    return (
      <Modal
        visible={showWinnerModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowWinnerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { borderColor: modalColor }, isTablet && styles.modalContentTablet]}>
            {isVictory && <ConfettiBurst />}

            {showMascots && (
              <Image
                source={mascotSource}
                style={[styles.modalMascots, isTablet && styles.modalMascotsTablet]}
                resizeMode="contain"
              />
            )}

            <ThreeDTitle
              text={modalTitle}
              color={titleColor}
              shadowColor={titleShadow}
              outlineColor={titleOutline}
              large={isTablet}
            />

            <View style={styles.modalSubtitleBannerWrap}>
              <View style={styles.modalRibbonTriangleLeft} />
              <View style={[styles.modalSubtitleBanner, { backgroundColor: bannerBg, borderColor: bannerBorder }]}>
                <Text style={[styles.modalSubtitleBannerText, { color: bannerTextColor }]}>{bannerText}</Text>
              </View>
              <View style={styles.modalRibbonTriangleRight} />
            </View>

            <View style={styles.modalCardsRow}>
              {(() => {
                const isSwappedColors = player1ColorHex === EXTRUSION_THEME.player2.primary;
                return (
                  <>
                    <View style={[styles.modalCard, isSwappedColors ? styles.modalCardP2 : styles.modalCardP1]}>
                      <Text style={isSwappedColors ? styles.modalCardLabelP2 : styles.modalCardLabelP1}>
                        {isBotMode ? "YOU (P1)" : "PLAYER 1"}
                      </Text>
                      <Text style={isSwappedColors ? styles.modalCardValP2 : styles.modalCardValP1}>
                        {scores.player1}
                      </Text>
                      <Text style={isSwappedColors ? styles.modalCardPercentP2 : styles.modalCardPercentP1}>
                        {p1Percent}% claimed
                      </Text>
                    </View>

                    <View style={styles.vsOuter}>
                      <View style={styles.vsStarburst}>
                        <Text style={styles.vsText}>vs</Text>
                      </View>
                    </View>

                    <View style={[styles.modalCard, isSwappedColors ? styles.modalCardP1 : styles.modalCardP2]}>
                      <Text style={isSwappedColors ? styles.modalCardLabelP1 : styles.modalCardLabelP2}>
                        {isBotMode ? "BOT (P2)" : "PLAYER 2"}
                      </Text>
                      <Text style={isSwappedColors ? styles.modalCardValP1 : styles.modalCardValP2}>
                        {scores.player2}
                      </Text>
                      <Text style={isSwappedColors ? styles.modalCardPercentP1 : styles.modalCardPercentP2}>
                        {p2Percent}% claimed
                      </Text>
                    </View>
                  </>
                );
              })()}
            </View>

            {currentCampaignNumber > 0 && isBotMode && (
              <View style={styles.modalStagePill}>
                <Text style={styles.modalLevelName}>
                  ✦ STAGE {currentCampaignNumber}: {level.name.toUpperCase()} ✦
                </Text>
              </View>
            )}

            {(isVictory || (winner === 2 && isBotMode)) ? (
              <View style={styles.modalStarsSection}>
                <View style={styles.modalStarsRow}>
                  {[1, 2, 3].map((starIdx) => {
                    const active = isVictory && starIdx <= numStars;
                    return (
                      <ThreeDStar key={starIdx} active={active} large={isTablet} />
                    );
                  })}
                </View>
                <Text style={styles.modalStarMsg}>
                  {isVictory
                    ? starMessage
                    : "SO CLOSE! GIVE IT ANOTHER SHOT!"}
                </Text>
              </View>
            ) : (
              <View style={styles.modalStarsSection}>
                <Text style={styles.modalStarMsg}>
                  {modalSubtitle.toUpperCase()}
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalPrimaryBtn,
                  styles.modalPrimaryBtnGold,
                  pressed && styles.btnPressed,
                ]}
                onPress={onButtonPress}
              >
                <Text style={[styles.modalPrimaryBtnText, styles.modalPrimaryBtnGoldText]}>
                  {buttonText}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.modalSecondaryBtn,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => {
                  setShowWinnerModal(false);
                  router.replace("/");
                }}
              >
                <Text style={styles.modalSecondaryBtnText}>RETURN TO MENU</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderLeaveModal = () => {
    if (!showLeaveModal) return null;

    return (
      <Modal
        visible={showLeaveModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLeaveModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.leaveModalContent}>
            <Text style={styles.leaveModalTitle}>Resume match?</Text>
            <Text style={styles.leaveModalText}>
              {level.campaignNumber > 0
                ? `You have an active match on Stage ${level.campaignNumber}: ${level.name}.`
                : "You have an active match in progress."}
            </Text>

            <View style={styles.leaveModalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.resumeBtn,
                  pressed && styles.resumeBtnPressed,
                ]}
                onPress={() => setShowLeaveModal(false)}
              >
                <Text style={styles.resumeBtnText}>YES, RESUME</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.leaveNoBtn,
                  pressed && styles.leaveNoBtnPressed,
                ]}
                onPress={async () => {
                  setShowLeaveModal(false);
                  await clearSessionSnapshot();
                  router.replace("/");
                }}
              >
                <Text style={styles.leaveNoBtnText}>NO</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <GameSceneBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.chromeSection}>
          <View
            style={[
              styles.topHeaderPanel,
              isCompactLayout && styles.topHeaderPanelCompact,
              isTightLayout && styles.topHeaderPanelTight,
            ]}
          >
            <CompactGameHeader
              levelNumber={level.campaignNumber}
              stageName={level.name}
              player1Score={scores.player1}
              player2Score={scores.player2}
              totalBoxes={totalBoxes}
              activePlayer={activePlayer}
              tapsRemaining={turn.tapsRemaining}
              isBotThinking={isBotThinking}
              winner={winner}
              gameMode={gameMode}
              player1ColorHex={player1ColorHex}
              player2ColorHex={player2ColorHex}
              density={layoutDensity}
            />
          </View>
        </View>

        <View
          style={styles.boardContainer}
          onLayout={(event) => {
            setBoardAreaHeight(event.nativeEvent.layout.height);
          }}
        >
          <GridBoard
            board={board}
            onTileTap={handleTileTap}
            onSpawn={handleSpawn}
            onExtrude={handleExtrude}
            onMoveBlock={handleMoveBlock}
            legalMoves={legalMoves}
            onTileLongPress={handleTileLongPress}
            disabled={isInteractionDisabled}
            lastBotMoves={lastBotMoves}
            recentMoves={recentMoves}
            activePlayer={activePlayer}
            turn={turn}
            targetingMode={targetingMode}
            excludedBoxId={excludedBoxId}
            gameMode={gameMode}
            player1ColorHex={player1ColorHex}
            player2ColorHex={player2ColorHex}
            availableHeight={boardAreaHeight}
            layoutDensity={layoutDensity}
          />
        </View>

        <View
          style={[
            styles.bottomControlsContainer,
            isCompactLayout && styles.bottomControlsContainerCompact,
            isTightLayout && styles.bottomControlsContainerTight,
          ]}
        >
          <View
            style={[
              styles.bottomRow,
              isCompactLayout && styles.bottomRowCompact,
              isTightLayout && styles.bottomRowTight,
            ]}
          >
            <Pressable
              style={({ pressed }) => [
                styles.largeLeaveBtn,
                isCompactLayout && styles.largeBtnCompact,
                isTightLayout && styles.largeBtnTight,
                pressed && styles.btnPressed,
              ]}
              onPress={() => setShowLeaveModal(true)}
            >
              <Text style={[styles.largeLeaveText, isTightLayout && styles.bottomBtnTextTight]}>
                LEAVE
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.largeUndoBtn,
                isCompactLayout && styles.largeBtnCompact,
                isTightLayout && styles.largeBtnTight,
                !canUndo && styles.btnDisabled,
                pressed && canUndo && styles.btnPressed,
              ]}
              onPress={handleUndo}
              disabled={!canUndo}
            >
              <Text style={[styles.largeUndoText, !canUndo && styles.textDisabled]}>
                ↩  UNDO LAST STEP
              </Text>
            </Pressable>
          </View>
        </View>
        {renderEndGameModal()}
        {renderLeaveModal()}
      </SafeAreaView>
    </GameSceneBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  chromeSection: {
    flexShrink: 0,
  },
  topHeaderPanel: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  topHeaderPanelCompact: {
    paddingTop: 4,
    paddingBottom: 0,
    paddingHorizontal: 12,
  },
  topHeaderPanelTight: {
    paddingTop: 2,
    paddingBottom: 0,
    paddingHorizontal: 10,
  },
  greenPlacementHint: {
    color: EXTRUSION_THEME.greenBlock.icon,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
    marginHorizontal: 12,
    textAlign: "center",
  },
  boardContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 0,
    flexShrink: 1,
  },
  bottomControlsContainer: {
    width: "100%",
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
    flexShrink: 0,
  },
  bottomControlsContainerCompact: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  bottomControlsContainerTight: {
    paddingHorizontal: 12,
    paddingBottom: 6,
    gap: 5,
  },
  undoBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: GAME_SCENE.controls.bg,
    borderWidth: 1.5,
    borderColor: GAME_SCENE.controls.border,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: GAME_SCENE.panel.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  undoBtnCompact: {
    height: 42,
    borderRadius: 14,
  },
  undoBtnTight: {
    height: 34,
    borderRadius: 12,
  },
  btnDisabled: {
    opacity: 0.35,
  },
  undoBtnText: {
    ...GAME_TYPOGRAPHY.button,
  },
  textDisabled: {
    color: GAME_SCENE.controls.primaryText,
    opacity: 0.6,
  },
  bottomRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  bottomRowCompact: {
    gap: 10,
  },
  bottomRowTight: {
    gap: 8,
  },
  largeLeaveBtn: {
    flex: 1,
    height: 52,
    borderRadius: 18,
    backgroundColor: GAME_SCENE.controls.bg,
    borderWidth: 1.5,
    borderColor: GAME_SCENE.controls.border,
    borderBottomWidth: 4.5,
    borderBottomColor: GAME_SCENE.controls.borderBottom,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: GAME_SCENE.controls.borderBottom,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  largeBtnCompact: {
    height: 44,
    borderRadius: 15,
    borderBottomWidth: 3.5,
  },
  largeBtnTight: {
    height: 38,
    borderRadius: 13,
    borderBottomWidth: 3,
  },
  btnPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2.5,
  },
  bottomBtnTextTight: {
    fontSize: 12,
  },
  largeLeaveText: {
    fontSize: 15,
    fontWeight: "900",
    color: GAME_SCENE.controls.text,
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  largeUndoBtn: {
    flex: 1.55,
    height: 52,
    borderRadius: 18,
    backgroundColor: GAME_SCENE.controls.primaryBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: GAME_SCENE.controls.primaryBorder,
    borderBottomWidth: 4.5,
    borderBottomColor: GAME_SCENE.controls.primaryBorderBottom,
    shadowColor: GAME_SCENE.controls.primaryBorderBottom,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  largeUndoText: {
    fontSize: 14,
    fontWeight: "900",
    color: GAME_SCENE.controls.primaryText,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(30, 18, 10, 0.62)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    maxWidth: 344,
    backgroundColor: "#FFF6DC",
    borderWidth: 2,
    borderColor: "#C6905D",
    borderBottomWidth: 6,
    borderBottomColor: "#BA8253",
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    shadowColor: "#2E1B0E",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 10,
    overflow: "visible",
  },
  modalContentTablet: {
    maxWidth: 460,
    padding: 32,
  },
  modalMascots: {
    width: "88%",
    height: 128,
    marginTop: -80,
    marginBottom: 4,
    zIndex: 10,
  },
  modalMascotsTablet: {
    height: 170,
    marginTop: -108,
    marginBottom: 8,
    zIndex: 10,
  },
  modalTitleText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 2,
    marginBottom: 18,
    textTransform: "uppercase",
  },
  modalSubtitleText: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: "700",
    color: "#5C3D2E",
    textAlign: "center",
    lineHeight: 19,
    marginVertical: 14,
    paddingHorizontal: 8,
  },
  modalStatsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    backgroundColor: "#FFF2D2",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 1.5,
    borderColor: "#C6905D",
  },
  modalStatCol: {
    alignItems: "center",
    minWidth: 70,
  },
  modalStatLabel: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  modalStatVal: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 28,
    fontWeight: "900",
    color: "#2E1B0E",
  },
  modalStatVs: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 13,
    fontWeight: "900",
    color: "#83684D",
  },
  modalActions: {
    width: "100%",
    gap: 10,
    marginTop: 6,
  },
  modalPrimaryBtn: {
    height: 52,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  modalPrimaryBtnText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#FFF6DC",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.2,
    includeFontPadding: false,
  },
  modalSecondaryBtn: {
    height: 48,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#C6905D",
    borderBottomWidth: 3.5,
    borderBottomColor: "#BA8253",
    backgroundColor: "#FFF2D2",
    justifyContent: "center",
    alignItems: "center",
  },
  modalSecondaryBtnText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#2E1B0E",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.2,
    includeFontPadding: false,
  },
  crownWrapper: {
    position: "absolute",
    top: -46,
    alignSelf: "center",
    zIndex: 99,
  },
  crownEmoji: {
    fontSize: 54,
    textShadowColor: "#2E1B0E",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 4,
  },
  confettiContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 10,
    overflow: "visible",
    zIndex: 1,
  },
  confettiParticle: {
    position: "absolute",
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "rgba(46, 27, 14, 0.25)",
  },
  modalSubtitleBannerWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  modalRibbonTriangleLeft: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderRightWidth: 9,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderRightColor: "#965222",
    opacity: 0.75,
  },
  modalRibbonTriangleRight: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftWidth: 9,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "#965222",
    opacity: 0.75,
  },
  modalSubtitleBanner: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingVertical: 5,
    paddingHorizontal: 18,
  },
  modalSubtitleBannerText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#FFF6DC",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textAlign: "center",
    includeFontPadding: false,
  },
  modalCardsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
    marginBottom: 14,
  },
  modalCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1.5,
    borderBottomWidth: 4,
  },
  modalCardP1: {
    backgroundColor: "#F45338",
    borderColor: "#D03B20",
    borderBottomColor: "#B92B14",
  },
  modalCardP2: {
    backgroundColor: "#FBCB4C",
    borderColor: "#D6A327",
    borderBottomColor: "#B07E0A",
  },
  modalCardLabelP1: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 10.5,
    fontWeight: "800",
    color: "#FFF5DD",
    letterSpacing: 0.8,
    marginBottom: 2,
    includeFontPadding: false,
  },
  modalCardValP1: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    includeFontPadding: false,
  },
  modalCardPercentP1: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#FFF5DD",
    opacity: 0.95,
    marginTop: 2,
    includeFontPadding: false,
  },
  modalCardLabelP2: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 10.5,
    fontWeight: "800",
    color: "#2E1B0E",
    letterSpacing: 0.8,
    marginBottom: 2,
    includeFontPadding: false,
  },
  modalCardValP2: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 32,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  modalCardPercentP2: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#2E1B0E",
    opacity: 0.9,
    marginTop: 2,
    includeFontPadding: false,
  },
  modalVsFlash: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 14,
    fontWeight: "900",
    color: "#2E1B0E",
  },
  modalStagePill: {
    backgroundColor: "#FFF2D2",
    borderColor: "#C6905D",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 14,
    marginBottom: 12,
    alignSelf: "center",
  },
  modalLevelName: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 11,
    fontWeight: "900",
    color: "#2E1B0E",
    letterSpacing: 1,
    textAlign: "center",
    includeFontPadding: false,
  },
  modalStarsSection: {
    backgroundColor: "#FFF2D2",
    borderRadius: 16,
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#C6905D",
    marginBottom: 16,
  },
  modalStarsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 4,
  },
  modalStar: {
    fontSize: 36,
    textShadowColor: "#2E1B0E",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  modalStarActive: {
    color: MODAL_UI.starActive,
  },
  modalStarInactive: {
    color: MODAL_UI.starInactive,
  },
  modalStarMsg: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 11,
    fontWeight: "900",
    color: "#5C3D2E",
    letterSpacing: 0.9,
    textAlign: "center",
    marginTop: 4,
  },
  modalPrimaryBtnGold: {
    backgroundColor: "#FBCB4C",
    borderWidth: 1.5,
    borderColor: "#D6A327",
    borderBottomWidth: 4.5,
    borderBottomColor: "#B07E0A",
    shadowColor: "#B07E0A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  modalPrimaryBtnGoldText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#2E1B0E",
    fontWeight: "900",
    fontSize: 15,
    includeFontPadding: false,
  },
  modalPrimaryBtnRed: {
    backgroundColor: "#F45338",
    borderWidth: 1.5,
    borderColor: "#D03B20",
    borderBottomWidth: 4.5,
    borderBottomColor: "#B92B14",
    shadowColor: "#B92B14",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  modalPrimaryBtnRedText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#FFF6DC",
    fontWeight: "900",
    fontSize: 15,
    includeFontPadding: false,
  },
  titleContainer: {
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    width: "100%",
  },
  titleContainerLarge: {
    height: 76,
    marginBottom: 12,
  },
  titleTextBase: {
    position: "absolute",
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 40,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 2,
    textTransform: "uppercase",
    left: 0,
    right: 0,
  },
  titleTextBaseLarge: {
    fontSize: 52,
  },
  starContainer: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  starContainerLarge: {
    width: 62,
    height: 62,
  },
  starBase: {
    position: "absolute",
    fontSize: 46,
    textAlign: "center",
  },
  starBaseLarge: {
    fontSize: 58,
  },
  starBaseInactive: {
    color: STAR_UI.inactive,
  },
  starBaseInactiveExtrusion: {
    color: STAR_UI.inactiveShadow,
    transform: [{ translateY: 3 }, { translateX: 1 }],
  },
  starBaseInactiveOutline: {
    color: STAR_UI.inactiveOutline,
    transform: [{ translateY: 1 }, { translateX: 0 }, { scale: 1.08 }],
  },
  crownContainer: {
    position: "absolute",
    top: -50,
    alignSelf: "center",
    zIndex: 99,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  crownEmojiBase: {
    position: "absolute",
    fontSize: 54,
    textAlign: "center",
  },
  vsOuter: {
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  vsStarburst: {
    width: 34,
    height: 34,
    backgroundColor: MODAL_UI.vsBadgeBg,
    borderColor: MODAL_UI.vsBadgeBorder,
    borderWidth: 2,
    borderRadius: 9,
    transform: [{ rotate: "45deg" }],
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#BA8253",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  vsText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 13,
    fontWeight: "900",
    color: MODAL_UI.vsBadgeText,
    transform: [{ rotate: "-45deg" }],
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  leaveModalContent: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#FFF6DC",
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#C6905D",
    borderBottomWidth: 5,
    borderBottomColor: "#BA8253",
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: "center",
    shadowColor: "#2E1B0E",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 12,
  },
  leaveModalTitle: {
    fontFamily: PLAYFUL_FONT_BOLD,
    fontSize: 22,
    fontWeight: "900",
    color: "#2E1B0E",
    letterSpacing: 0.4,
    textAlign: "center",
    marginBottom: 10,
  },
  leaveModalText: {
    fontFamily: PLAYFUL_FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: "600",
    color: "#5C3D2E",
    textAlign: "center",
    marginBottom: 22,
    lineHeight: 20,
    paddingHorizontal: 4,
  },
  leaveModalActions: {
    width: "100%",
    gap: 10,
  },
  resumeBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: "#EAA866",
    borderWidth: 1.5,
    borderColor: "#C48248",
    borderBottomWidth: 4,
    borderBottomColor: "#965222",
    justifyContent: "center",
    alignItems: "center",
  },
  resumeBtnPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  resumeBtnText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#4A1E00",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.1,
    includeFontPadding: false,
  },
  leaveNoBtn: {
    height: 48,
    borderRadius: 16,
    backgroundColor: "#3A2214",
    borderWidth: 1.5,
    borderColor: "#55331E",
    borderBottomWidth: 4,
    borderBottomColor: "#22120A",
    justifyContent: "center",
    alignItems: "center",
  },
  leaveNoBtnPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  leaveNoBtnText: {
    fontFamily: PLAYFUL_FONT_BOLD,
    color: "#FFF6DC",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
    includeFontPadding: false,
  },
});