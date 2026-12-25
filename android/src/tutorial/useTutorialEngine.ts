import { useState, useCallback, useMemo } from "react";
import { TUTORIAL_STEPS, TutorialStep } from "./tutorialSteps";
import { Coord, GameBox } from "../types/box";
import { GameBoard } from "../types/board";
import { Player } from "../types/game";
import { TurnState } from "../types/session";
import { EXTRUSION_THEME, PLAYER_1_PRIMARY, PLAYER_2_PRIMARY } from "../constants/theme/extrusionTheme";
import {
  computeUnlockedWhiteState,
  executeExtrusion,
  executeSpawn,
  getLegalExtrusionActions,
  type ExtrudeDirection,
  type ExtrusionAction,
} from "../engine/extrusion/extrusionEngine";
import { createTurnState } from "../hooks/useTurnState";
import type { CliboExpression } from "./CliboMascot";

const BOARD_ROWS = 10;
const BOARD_COLS = 6;

function createEmptyExtrusionBoard(): GameBoard {
  return {
    rows: BOARD_ROWS,
    cols: BOARD_COLS,
    cellMap: Array.from({ length: BOARD_ROWS }, () => Array<string | null>(BOARD_COLS).fill(null)),
    boxes: {},
    unlockedWhiteRows: [],
    unlockedWhiteCells: [],
  };
}

function addBlockToBoard(
  board: GameBoard,
  id: string,
  owner: Player,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  frozenBy: Player | null = null
): GameBoard {
  const cells: Coord[] = [];
  const nextCellMap = board.cellMap.map((row) => [...row]);
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      cells.push({ row: r, col: c });
      nextCellMap[r][c] = id;
    }
  }
  const box: GameBox = {
    id,
    blockType: "standard",
    size: cells.length,
    captureThreshold: cells.length,
    cells,
    anchor: { row: r1, col: c1 },
    shape: cells.length === 1 ? "single" : "square",
    count: cells.length,
    owner,
    claimedBy: owner,
    frozenBy,
    baseColor: owner === 1 ? PLAYER_1_PRIMARY : PLAYER_2_PRIMARY,
  };
  return {
    ...board,
    cellMap: nextCellMap,
    boxes: { ...board.boxes, [id]: box },
  };
}

function buildInitialBoardForStep(stepIndex: number): {
  board: GameBoard;
  recentMoves: Coord[];
} {
  let board = createEmptyExtrusionBoard();
  const kind = TUTORIAL_STEPS[stepIndex]?.kind ?? "spawn_region";

  switch (kind) {
    case "spawn_region": {
      // Opponent block in bottom Yellow region so both territories are obvious
      board = addBlockToBoard(board, "tut-y-1", 2, 6, 2, 7, 3);
      return { board, recentMoves: [] };
    }
    case "expand_any": {
      board = addBlockToBoard(board, "tut-r-1", 1, 2, 2, 2, 2);
      board = addBlockToBoard(board, "tut-y-1", 2, 7, 2, 8, 3);
      return { board, recentMoves: [] };
    }
    case "invade_neutral": {
      board = addBlockToBoard(board, "tut-r-1", 1, 4, 2, 4, 3);
      board = addBlockToBoard(board, "tut-y-1", 2, 7, 4, 8, 5);
      return { board, recentMoves: [] };
    }
    case "freeze_gulp": {
      board = addBlockToBoard(board, "tut-r-1", 1, 4, 2, 4, 3);
      board = addBlockToBoard(board, "tut-r-side", 1, 5, 1, 5, 1); // 1×1 block: cannot gulp corner of 2×2 Yellow
      board = addBlockToBoard(board, "tut-y-1", 2, 5, 2, 6, 3);
      const whiteState = computeUnlockedWhiteState(board);
      return { board: { ...board, ...whiteState }, recentMoves: [] };
    }
    case "full_gulp": {
      board = addBlockToBoard(board, "tut-r-1", 1, 4, 2, 5, 3);
      board = addBlockToBoard(board, "tut-r-side", 1, 5, 1, 5, 1);
      board = addBlockToBoard(board, "tut-y-1", 2, 6, 2, 6, 3, 1); // Already frozen by P1
      board = addBlockToBoard(board, "tut-y-2", 2, 8, 4, 9, 5);
      const whiteState = computeUnlockedWhiteState(board);
      return {
        board: { ...board, ...whiteState },
        recentMoves: [{ row: 5, col: 2 }, { row: 5, col: 3 }],
      };
    }
  }
}

export interface UseTutorialEngineResult {
  currentStepIndex: number;
  stepAttempt: number;
  totalSteps: number;
  currentStep: TutorialStep;
  board: GameBoard;
  legalMoves: readonly ExtrusionAction[];
  recentMoves: Coord[];
  turn: TurnState;
  stepCompleted: boolean;
  warningMessage: string | null;
  displayTitle: string;
  displayMessage: string;
  displayExpression: CliboExpression;
  canGoPrev: boolean;
  canGoNext: boolean;
  isLastStep: boolean;
  handleSpawn: (row: number, col: number) => void;
  handleExtrude: (boxId: string, direction: ExtrudeDirection) => void;
  advanceStep: () => void;
  prevStep: () => void;
  resetStep: () => void;
}

export function useTutorialEngine(onComplete?: () => void): UseTutorialEngineResult {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepAttempt, setStepAttempt] = useState(0);
  const [state, setState] = useState<{
    board: GameBoard;
    recentMoves: Coord[];
    stepCompleted: boolean;
    warningMessage: string | null;
  }>(() => ({
    ...buildInitialBoardForStep(0),
    stepCompleted: false,
    warningMessage: null,
  }));

  const currentStep = TUTORIAL_STEPS[stepIdx] ?? TUTORIAL_STEPS[0];

  const loadStep = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, nextIdx));
    const initial = buildInitialBoardForStep(clamped);
    setStepIdx(clamped);
    setStepAttempt((n) => n + 1);
    setState({
      board: initial.board,
      recentMoves: initial.recentMoves,
      stepCompleted: false,
      warningMessage: null,
    });
  }, []);

  const advanceStep = useCallback(() => {
    if (stepIdx < TUTORIAL_STEPS.length - 1) {
      loadStep(stepIdx + 1);
    } else if (onComplete) {
      onComplete();
    }
  }, [stepIdx, loadStep, onComplete]);

  const prevStep = useCallback(() => {
    if (stepIdx > 0) {
      loadStep(stepIdx - 1);
    }
  }, [stepIdx, loadStep]);

  const resetStep = useCallback(() => {
    loadStep(stepIdx);
  }, [stepIdx, loadStep]);

  const legalMoves = useMemo<readonly ExtrusionAction[]>(() => {
    if (state.stepCompleted) return [];
    const all = getLegalExtrusionActions(
      state.board,
      state.board.unlockedWhiteRows,
      state.board.unlockedWhiteCells,
      1
    );

    switch (currentStep.kind) {
      case "spawn_region":
        return all.filter((m) => m.type === "spawn");
      case "expand_any":
        return all.filter(
          (m) => m.type === "extrude" && state.board.boxes[m.boxId]?.owner === 1
        );
      case "invade_neutral":
      case "freeze_gulp":
      case "full_gulp":
        return all.filter(
          (m) =>
            m.type === "extrude" &&
            m.boxId === "tut-r-1" &&
            m.direction === "down"
        );
    }
  }, [state.board, state.stepCompleted, currentStep.kind]);

  const handleSpawn = useCallback(
    (row: number, col: number) => {
      if (state.stepCompleted || currentStep.kind !== "spawn_region") return;

      // Teach the region rule interactively: bottom half belongs to Yellow (Bot)
      if (row >= state.board.rows / 2) {
        setState((prev) => ({
          ...prev,
          warningMessage:
            "Watch out! The bottom half is Bot's Yellow region — tapping there gives a block to the Bot. Tap an empty tile in your top Red region!",
        }));
        return;
      }

      const result = executeSpawn(state.board, row, col, 1);
      if (!result) return;

      setState({
        board: result.board,
        recentMoves: [{ row, col }],
        stepCompleted: true,
        warningMessage: null,
      });
    },
    [state.board, state.stepCompleted, currentStep.kind]
  );

  const handleExtrude = useCallback(
    (boxId: string, direction: ExtrudeDirection) => {
      if (state.stepCompleted || currentStep.kind === "spawn_region") return;

      const box = state.board.boxes[boxId];
      if (!box || box.owner !== 1) return;

      if (currentStep.kind !== "expand_any" && direction !== "down") {
        setState((prev) => ({
          ...prev,
          warningMessage: "For this lesson, expand DOWN (▼) to see the rule in action!",
        }));
        return;
      }

      const result = executeExtrusion(state.board, boxId, direction, 1);
      if (!result) return;

      setState({
        board: result.board,
        recentMoves: result.addedCells,
        stepCompleted: true,
        warningMessage: null,
      });
    },
    [state.board, state.stepCompleted, currentStep.kind]
  );

  const turn = useMemo<TurnState>(
    () => ({
      ...createTurnState(1),
      tapsRemaining: state.stepCompleted ? 0 : 1,
    }),
    [state.stepCompleted]
  );

  const displayTitle = state.stepCompleted
    ? currentStep.completedTitle
    : currentStep.title;

  const displayMessage = state.warningMessage
    ? state.warningMessage
    : state.stepCompleted
      ? currentStep.completedMessage
      : currentStep.prompt;

  const displayExpression: CliboExpression = state.warningMessage
    ? "warning"
    : state.stepCompleted
      ? currentStep.completedExpression
      : currentStep.expression;

  return {
    currentStepIndex: stepIdx,
    stepAttempt,
    totalSteps: TUTORIAL_STEPS.length,
    currentStep,
    board: state.board,
    legalMoves,
    recentMoves: state.recentMoves,
    turn,
    stepCompleted: state.stepCompleted,
    warningMessage: state.warningMessage,
    displayTitle,
    displayMessage,
    displayExpression,
    canGoPrev: stepIdx > 0,
    canGoNext: stepIdx < TUTORIAL_STEPS.length - 1,
    isLastStep: stepIdx >= TUTORIAL_STEPS.length - 1,
    handleSpawn,
    handleExtrude,
    advanceStep,
    prevStep,
    resetStep,
  };
}

export const TUTORIAL_PLAYER_COLORS = {
  player1: EXTRUSION_THEME.player1.primary,
  player2: EXTRUSION_THEME.player2.primary,
};
