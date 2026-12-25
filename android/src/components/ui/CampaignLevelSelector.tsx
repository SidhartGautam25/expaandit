import React, { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import { useFocusEffect } from "expo-router";
import { GAME_THEME } from "../../constants/theme";
import { getExtrusionDifficultyName } from "../../constants/levels";
import { VISIBLE_CAMPAIGN_LEVELS } from "../../registries/campaignLevels";

interface CampaignLevelSelectorProps {
  currentLevelId: string;
  onSelectLevel: (levelId: string) => void;
  highestUnlocked: number;
  completedLevelIds: string[];
  disabled?: boolean;
  compact?: boolean;
}

export function CampaignLevelSelector({
  currentLevelId,
  onSelectLevel,
  highestUnlocked,
  completedLevelIds,
  disabled = false,
  compact = false,
}: CampaignLevelSelectorProps) {
  const selected = VISIBLE_CAMPAIGN_LEVELS.find((l) => l.id === currentLevelId);
  const scrollViewRef = useRef<ScrollView>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const itemLayoutsRef = useRef<Record<string, { y: number; height: number }>>({});
  const hasInitialScrolledRef = useRef(false);

  const scrollToActiveLevel = useCallback(
    (animated: boolean) => {
      const item = itemLayoutsRef.current[currentLevelId];
      if (!item || viewportHeight <= 0 || !scrollViewRef.current) return;
      const maxScroll = contentHeight > 0 ? Math.max(0, contentHeight - viewportHeight) : item.y;
      const idealY = item.y - (viewportHeight - item.height) / 2;
      const targetY = Math.max(0, Math.min(maxScroll, idealY));
      scrollViewRef.current.scrollTo({ y: targetY, animated });
    },
    [currentLevelId, viewportHeight, contentHeight]
  );

  useEffect(() => {
    if (viewportHeight <= 0) return;
    const timer = setTimeout(() => {
      scrollToActiveLevel(hasInitialScrolledRef.current);
      hasInitialScrolledRef.current = true;
    }, 40);
    return () => clearTimeout(timer);
  }, [currentLevelId, viewportHeight, contentHeight, scrollToActiveLevel]);

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        scrollToActiveLevel(false);
      }, 60);
      return () => clearTimeout(timer);
    }, [scrollToActiveLevel])
  );

  return (
    <View style={styles.container}>
      <View
        style={styles.scrollWrapper}
        onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.verticalList}
          contentContainerStyle={styles.scrollContent}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={(_w, h) => setContentHeight(h)}
        >
          {VISIBLE_CAMPAIGN_LEVELS.map((level) => {
            const isSelected = level.id === currentLevelId;
            const isLocked = level.campaignNumber > highestUnlocked;
            const isCompleted = completedLevelIds.includes(level.id);
            const canSelect = !disabled && !isLocked;

            const hasWall = level.neutralBlocks?.some((block) => block.blockType === "wall");
            const hasBlue = level.neutralBlocks?.some(
              (block) => block.blockType === "neutral" || (!block.blockType && block.r1 !== undefined)
            );
            const hasGreen = level.neutralBlocks?.some((block) => block.blockType === "movable_green");
            const featureTag =
              level.campaignNumber === 0
                ? "Guide"
                : level.subBoards?.length
                  ? "Sub-boards"
                  : hasWall
                    ? "Wall blocks"
                    : hasBlue
                      ? "Blue blocks"
                      : hasGreen
                        ? "Sliding blocks"
                        : "Plain board";
            const botName = `${getExtrusionDifficultyName(level.botDifficulty)} (Lvl ${level.botDifficulty})`;

            return (
              <Pressable
                key={level.id}
                onLayout={(e) => {
                  const { y, height } = e.nativeEvent.layout;
                  itemLayoutsRef.current[level.id] = { y, height };
                  if (
                    level.id === currentLevelId &&
                    !hasInitialScrolledRef.current &&
                    viewportHeight > 0
                  ) {
                    scrollToActiveLevel(false);
                    hasInitialScrolledRef.current = true;
                  }
                }}
                style={({ pressed }) => [
                  styles.levelCard,
                  compact && styles.levelCardCompact,
                  isSelected && canSelect && styles.levelCardSelected,
                  (disabled || isLocked) && styles.levelCardDisabled,
                  isLocked && styles.levelCardLocked,
                  pressed && canSelect && styles.levelCardPressed,
                ]}
                onPress={() => canSelect && onSelectLevel(level.id)}
                disabled={!canSelect}
              >
                <View style={styles.levelCardHeader}>
                  <View style={styles.levelTitleRow}>
                    <View
                      style={[
                        styles.stageBadge,
                        isSelected && canSelect && styles.stageBadgeSelected,
                        isCompleted && !isSelected && styles.stageBadgeCompleted,
                      ]}
                    >
                      <Text
                        style={[
                          styles.stageNumber,
                          isSelected && canSelect && styles.stageNumberSelected,
                          isCompleted && !isSelected && styles.stageNumberCompleted,
                        ]}
                      >
                        {isLocked
                          ? "🔒"
                          : isCompleted
                            ? "✓"
                            : level.campaignNumber === 0
                              ? "0"
                              : level.campaignNumber}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.levelName,
                        isSelected && canSelect && styles.levelNameSelected,
                        isLocked && styles.levelNameLocked,
                      ]}
                      numberOfLines={1}
                    >
                      {level.campaignNumber === 0
                        ? `Level 0 · ${level.name}`
                        : `Stage ${level.campaignNumber}: ${level.name}`}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.featureBadge,
                      isSelected && canSelect && styles.featureBadgeSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.featureText,
                        isSelected && canSelect && styles.featureTextSelected,
                      ]}
                    >
                      {featureTag}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.levelGrid,
                    isSelected && canSelect && styles.levelGridSelected,
                  ]}
                >
                  {level.rows}×{level.cols} · {botName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {selected && !compact && selected.campaignNumber <= highestUnlocked && (
        <View style={styles.descBox}>
          <Text style={styles.descText}>{selected.description}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  scrollWrapper: {
    height: 220,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderRadius: 16,
    backgroundColor: GAME_THEME.surface.cardInner,
    padding: 8,
  },
  verticalList: {
    flex: 1,
  },
  scrollContent: {
    gap: 8,
    paddingRight: 2,
  },
  levelCard: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
    borderBottomWidth: 3.5,
    borderBottomColor: GAME_THEME.surface.cardBevel,
    backgroundColor: GAME_THEME.surface.card,
    width: "100%",
  },
  levelCardCompact: {
    paddingVertical: 8,
  },
  levelCardSelected: {
    borderColor: GAME_THEME.button.gold.border,
    borderBottomColor: GAME_THEME.button.gold.bevel,
    backgroundColor: GAME_THEME.button.gold.bg,
  },
  levelCardPressed: {
    transform: [{ translateY: 1 }],
  },
  levelCardDisabled: {
    opacity: 0.85,
  },
  levelCardLocked: {
    opacity: 0.55,
    backgroundColor: GAME_THEME.surface.cardInner,
  },
  levelCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 3,
    gap: 6,
  },
  levelTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  stageBadge: {
    minWidth: 24,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 8,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderWidth: 1,
    borderColor: GAME_THEME.surface.cardBorder,
    justifyContent: "center",
    alignItems: "center",
  },
  stageBadgeSelected: {
    backgroundColor: GAME_THEME.button.espresso.bg,
    borderColor: GAME_THEME.button.espresso.border,
  },
  stageBadgeCompleted: {
    backgroundColor: GAME_THEME.badge.winBg,
    borderColor: GAME_THEME.badge.winBorder,
  },
  stageNumber: {
    fontSize: 11,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    textAlign: "center",
    includeFontPadding: false,
  },
  stageNumberSelected: {
    color: GAME_THEME.text.onDark,
  },
  stageNumberCompleted: {
    color: GAME_THEME.badge.winText,
  },
  levelName: {
    fontSize: 13,
    fontWeight: "900",
    color: GAME_THEME.text.primary,
    flex: 1,
    includeFontPadding: false,
  },
  levelNameSelected: {
    color: GAME_THEME.button.gold.text,
  },
  levelNameLocked: {
    color: GAME_THEME.text.muted,
  },
  featureBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderWidth: 1,
    borderColor: GAME_THEME.surface.cardBorder,
  },
  featureBadgeSelected: {
    backgroundColor: GAME_THEME.button.espresso.bg,
    borderColor: GAME_THEME.button.espresso.border,
  },
  featureText: {
    fontSize: 9.5,
    fontWeight: "900",
    color: GAME_THEME.text.secondary,
    includeFontPadding: false,
  },
  featureTextSelected: {
    color: GAME_THEME.text.onDark,
  },
  levelGrid: {
    fontSize: 10,
    fontWeight: "700",
    color: GAME_THEME.text.muted,
    marginLeft: 32,
    includeFontPadding: false,
  },
  levelGridSelected: {
    color: GAME_THEME.text.secondary,
  },
  descBox: {
    marginTop: 10,
    backgroundColor: GAME_THEME.surface.cardInner,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: GAME_THEME.surface.cardBorder,
  },
  descText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: GAME_THEME.text.secondary,
    textAlign: "center",
    lineHeight: 16,
  },
});
