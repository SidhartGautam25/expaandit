import React from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { CliboMascot, CliboExpression } from "./CliboMascot";

export interface CliboGuideProps {
  stepNumber: number;
  totalSteps: number;
  badgeLabel: string;
  title: string;
  message: string;
  expression?: CliboExpression;
  stepCompleted?: boolean;
  isWarning?: boolean;
  canGoPrev?: boolean;
  canGoNext?: boolean;
  isLastStep?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onRetryStep?: () => void;
  compact?: boolean;
}

export function CliboGuide({
  stepNumber,
  totalSteps,
  badgeLabel,
  title,
  message,
  expression = "explaining",
  stepCompleted = false,
  isWarning = false,
  canGoPrev = false,
  onPrev,
  onNext,
  onRetryStep,
  isLastStep = false,
  compact = false,
}: CliboGuideProps) {
  const nextLabel = isLastStep ? "START STAGE 1 ▶" : "NEXT ▶";

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <CliboMascot expression={expression} size={compact ? 56 : 68} />

      <View
        style={[
          styles.speechBubble,
          compact && styles.speechBubbleCompact,
          stepCompleted && styles.speechBubbleDone,
          isWarning && styles.speechBubbleWarning,
        ]}
      >
        <View style={styles.bubbleHeader}>
          <View style={styles.headerBadges}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>
                STEP {stepNumber}/{totalSteps}
              </Text>
            </View>

            <View
              style={[
                styles.topicBadge,
                stepCompleted && styles.topicBadgeDone,
                isWarning && styles.topicBadgeWarning,
              ]}
            >
              <Text
                style={[
                  styles.topicBadgeText,
                  stepCompleted && styles.topicBadgeTextDone,
                  isWarning && styles.topicBadgeTextWarning,
                ]}
              >
                {stepCompleted ? "✓ DONE" : badgeLabel}
              </Text>
            </View>
          </View>

          {stepCompleted && onRetryStep && (
            <Pressable
              onPress={onRetryStep}
              style={({ pressed }) => [styles.retryBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.retryBtnText}>↺ RETRY</Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.titleText, compact && styles.titleTextCompact]}>
          {title}
        </Text>
        <Text
          style={[
            styles.messageText,
            compact && styles.messageTextCompact,
            isWarning && styles.warningMessageText,
          ]}
        >
          {message}
        </Text>

        <View style={styles.navigationRow}>
          <Pressable
            style={({ pressed }) => [
              styles.navBtn,
              styles.prevBtn,
              !canGoPrev && styles.btnDisabled,
              pressed && canGoPrev && styles.btnPressed,
            ]}
            onPress={onPrev}
            disabled={!canGoPrev}
          >
            <Text style={[styles.prevBtnText, !canGoPrev && styles.textDisabled]}>
              ◀ BACK
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.navBtn,
              isLastStep
                ? styles.startBtn
                : stepCompleted
                  ? styles.nextBtnReady
                  : styles.nextBtn,
              pressed && styles.btnPressed,
            ]}
            onPress={onNext}
          >
            <Text
              style={[
                styles.nextBtnText,
                isLastStep && styles.startBtnText,
              ]}
            >
              {nextLabel}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 6,
    gap: 8,
  },
  containerCompact: {
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 4,
    gap: 6,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: "#FFF6DC",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#C6905D",
    borderBottomWidth: 3.5,
    borderBottomColor: "#BA8253",
    paddingHorizontal: 12,
    paddingVertical: 9,
    shadowColor: "#BA8253",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  speechBubbleCompact: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 15,
  },
  speechBubbleDone: {
    borderColor: "#16A34A",
    borderBottomColor: "#15803D",
  },
  speechBubbleWarning: {
    borderColor: "#D03B20",
    borderBottomColor: "#B92B14",
  },
  bubbleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  headerBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
    flex: 1,
  },
  stepBadge: {
    backgroundColor: "#FBCB4C",
    borderWidth: 1,
    borderColor: "#D6A327",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  stepBadgeText: {
    fontSize: 9.5,
    fontWeight: "900",
    color: "#2E1B0E",
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  topicBadge: {
    backgroundColor: "#FFF2D2",
    borderWidth: 1,
    borderColor: "#C6905D",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  topicBadgeDone: {
    backgroundColor: "#DCFCE7",
    borderColor: "#4ADE80",
  },
  topicBadgeWarning: {
    backgroundColor: "#FEE2E2",
    borderColor: "#F87171",
  },
  topicBadgeText: {
    fontSize: 9.5,
    fontWeight: "900",
    color: "#83684D",
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  topicBadgeTextDone: {
    color: "#15803D",
  },
  topicBadgeTextWarning: {
    color: "#B91C1C",
  },
  retryBtn: {
    backgroundColor: "#FFF2D2",
    borderWidth: 1,
    borderColor: "#C6905D",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9,
  },
  retryBtnText: {
    fontSize: 9.5,
    fontWeight: "900",
    color: "#2E1B0E",
    includeFontPadding: false,
  },
  titleText: {
    fontSize: 13.5,
    fontWeight: "900",
    color: "#2E1B0E",
    marginBottom: 2,
    includeFontPadding: false,
  },
  titleTextCompact: {
    fontSize: 12.5,
  },
  messageText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#5C3D2E",
    lineHeight: 15.5,
  },
  messageTextCompact: {
    fontSize: 11,
    lineHeight: 14.5,
  },
  warningMessageText: {
    color: "#B91C1C",
    fontWeight: "700",
  },
  navigationRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  navBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  prevBtn: {
    backgroundColor: "#EAA866",
    borderWidth: 1.5,
    borderColor: "#C48248",
    borderBottomWidth: 3,
    borderBottomColor: "#965222",
  },
  prevBtnText: {
    fontSize: 10.5,
    fontWeight: "900",
    color: "#4A1E00",
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  nextBtn: {
    backgroundColor: "#3A2214",
    borderWidth: 1.5,
    borderColor: "#55331E",
    borderBottomWidth: 3,
    borderBottomColor: "#22120A",
  },
  nextBtnReady: {
    backgroundColor: "#F45338",
    borderWidth: 1.5,
    borderColor: "#D03B20",
    borderBottomWidth: 3,
    borderBottomColor: "#B92B14",
  },
  startBtn: {
    backgroundColor: "#F45338",
    borderWidth: 1.5,
    borderColor: "#D03B20",
    borderBottomWidth: 3,
    borderBottomColor: "#B92B14",
  },
  nextBtnText: {
    fontSize: 10.5,
    fontWeight: "900",
    color: "#FFF6DC",
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  startBtnText: {
    color: "#FFFFFF",
  },
  btnPressed: {
    transform: [{ translateY: 1 }],
  },
  btnDisabled: {
    opacity: 0.4,
  },
  textDisabled: {
    opacity: 0.7,
  },
});
