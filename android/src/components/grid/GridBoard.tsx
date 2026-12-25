import React, { useMemo, useState, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  PanResponder,
  useWindowDimensions,
  Pressable,
} from "react-native";
import { GameBoard } from "../../types/board";
import { Player } from "../../types/game";
import { Coord, GameBox } from "../../types/box";
import { TurnState } from "../../types/session";
import {
  fitBoardLayout,
  getBoardContentSize,
  getCellLayout,
  type CellLayout,
} from "../../engine/board/boardLayout";
import {
  findSubBoardForCell,
  getCellTerritoryZone,
  getBlockRect,
  isCellsRectangle,
  type ExtrudeDirection,
  type ExtrusionAction,
  type RectBounds,
} from "../../engine/extrusion/extrusionEngine";
import { EXTRUSION_THEME } from "../../constants/theme/extrusionTheme";
import type { SubBoardConfig } from "../../types/campaignBlueprint";
import type { GameLayoutDensity } from "../../utils/gameLayoutDensity";

function getSubBoardOffsets(
  subBoards: readonly SubBoardConfig[],
  start: "r1" | "c1",
  end: "r2" | "c2",
  extraGap: number
) {
  const offsets = new Map<SubBoardConfig, number>();

  // Shift each sub-board as a unit so every tile inside keeps the same spacing.
  for (const subBoard of [...subBoards].sort((a, b) => a[start] - b[start])) {
    let offset = 0;
    for (const [previous, previousOffset] of offsets) {
      if (previous[end] < subBoard[start]) {
        offset = Math.max(offset, previousOffset + extraGap);
      }
    }
    offsets.set(subBoard, offset);
  }

  return offsets;
}

interface GridBoardProps {
  board: GameBoard;
  legalMoves: readonly ExtrusionAction[];
  onMoveBlock: (boxId: string, direction: ExtrudeDirection) => void;
  onTileTap: (row: number, col: number) => void;
  onSpawn?: (row: number, col: number) => void;
  onExtrude?: (boxId: string, direction: ExtrudeDirection) => void;
  onTileLongPress?: (row: number, col: number) => void;
  disabled: boolean;
  lastBotMoves: Coord[];
  recentMoves?: Coord[];
  activePlayer: Player;
  turn: TurnState;
  targetingMode?: boolean;
  excludedBoxId?: string | null;
  gameMode?: "bot" | "pvp";
  player1ColorHex?: string;
  player2ColorHex?: string;
  availableHeight?: number;
  layoutDensity?: GameLayoutDensity;
}

type BlockMove = Extract<ExtrusionAction, { boxId: string }>;

const ARROWS: Record<ExtrudeDirection, { glyph: string; x: number; y: number }> = {
  up: { glyph: "▲", x: 0, y: -1 },
  down: { glyph: "▼", x: 0, y: 1 },
  left: { glyph: "◀", x: -1, y: 0 },
  right: { glyph: "▶", x: 1, y: 0 },
};

const HINT_SIZE = 24;
const NO_BLOCK_MOVES: readonly BlockMove[] = [];
const RECENT_BORDER_WIDTH = 2.5;

interface CurvyCellBorder {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  borderTopWidth: number;
  borderBottomWidth: number;
  borderLeftWidth: number;
  borderRightWidth: number;
  borderTopLeftRadius: number;
  borderTopRightRadius: number;
  borderBottomLeftRadius: number;
  borderBottomRightRadius: number;
}

function darkenColor(hex: string, factor = 0.72): string {
  if (!hex.startsWith("#") || (hex.length !== 7 && hex.length !== 4)) {
    return "#B45309";
  }
  let r = 0, g = 0, b = 0;
  if (hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  } else {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  }
  r = Math.round(Math.max(0, r * factor));
  g = Math.round(Math.max(0, g * factor));
  b = Math.round(Math.max(0, b * factor));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`.toUpperCase();
}

function getDarkBorderColor(
  box: GameBox,
  player1ColorHex: string,
  player2ColorHex: string
): string {
  if (box.owner === 1) {
    if (player1ColorHex === EXTRUSION_THEME.player1.primary) {
      return "#B91C1C";
    }
    if (player1ColorHex === EXTRUSION_THEME.player2.primary) {
      return "#B45309";
    }
    return darkenColor(player1ColorHex, 0.72);
  }
  if (box.owner === 2) {
    if (player2ColorHex === EXTRUSION_THEME.player2.primary) {
      return "#B45309";
    }
    if (player2ColorHex === EXTRUSION_THEME.player1.primary) {
      return "#B91C1C";
    }
    return darkenColor(player2ColorHex, 0.72);
  }
  if (box.blockType === "movable_green") {
    return "#047857"; // Vibrant dark emerald green
  }
  return "#234E66"; // Vibrant dark slate blue
}

function getCurvyCellBorders(
  cells: readonly Coord[],
  blockRect: RectBounds,
  layout: CellLayout,
  cellStep: number,
  borderRadius: number
): CurvyCellBorder[] {
  if (cells.length === 0) return [];

  const cellSet = new Set(cells.map((c) => `${c.row},${c.col}`));
  const inset = 2;
  const bw = RECENT_BORDER_WIDTH;
  const innerRadius = Math.max(4, borderRadius - 1);

  const colLeft = (c: number) =>
    c === blockRect.c1 ? inset : (c - blockRect.c1) * cellStep;

  const colRight = (c: number) =>
    c === blockRect.c2 ? layout.width - inset : (c + 1 - blockRect.c1) * cellStep;

  const rowTop = (r: number) =>
    r === blockRect.r1 ? inset : (r - blockRect.r1) * cellStep;

  const rowBottom = (r: number) =>
    r === blockRect.r2 ? layout.height - inset : (r + 1 - blockRect.r1) * cellStep;

  return cells.map((cell) => {
    const { row: r, col: c } = cell;
    const hasTop = cellSet.has(`${r - 1},${c}`);
    const hasBottom = cellSet.has(`${r + 1},${c}`);
    const hasLeft = cellSet.has(`${r},${c - 1}`);
    const hasRight = cellSet.has(`${r},${c + 1}`);

    const left = colLeft(c);
    const right = colRight(c);
    const top = rowTop(r);
    const bottom = rowBottom(r);

    const rTL = !hasTop && !hasLeft ? innerRadius : 0;
    const rTR = !hasTop && !hasRight ? innerRadius : 0;
    const rBL = !hasBottom && !hasLeft ? innerRadius : 0;
    const rBR = !hasBottom && !hasRight ? innerRadius : 0;

    return {
      key: `curvy-cell-${r}-${c}`,
      left,
      top,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
      borderTopWidth: hasTop ? 0 : bw,
      borderBottomWidth: hasBottom ? 0 : bw,
      borderLeftWidth: hasLeft ? 0 : bw,
      borderRightWidth: hasRight ? 0 : bw,
      borderTopLeftRadius: rTL,
      borderTopRightRadius: rTR,
      borderBottomLeftRadius: rBL,
      borderBottomRightRadius: rBR,
    };
  });
}

interface ExtrudedBlockItemProps {
  box: GameBox;
  layout: CellLayout;
  borderRadius: number;
  moves: readonly BlockMove[];
  disabled: boolean;
  player1ColorHex: string;
  player2ColorHex: string;
  isSelected: boolean;
  onSelect: (boxId: string) => void;
  onAction: (move: BlockMove) => void;
  recentCells: readonly Coord[];
  cellSize: number;
  cellStep: number;
  blockRect: RectBounds;
}

function ExtrudedBlockItem({
  box, layout, borderRadius, moves, disabled,
  player1ColorHex, player2ColorHex, isSelected, onSelect, onAction,
  recentCells, cellSize, cellStep, blockRect,
}: ExtrudedBlockItemProps) {
  const wall = box.blockType === "wall";
  const green = box.blockType === "movable_green";
  const neutral = box.owner === null;
  const isFrozen = box.frozenBy !== null;
  const canInteract = !disabled && moves.length > 0 && !wall && !isFrozen;
  const blockTheme = wall
    ? EXTRUSION_THEME.wallBlock
    : green
      ? EXTRUSION_THEME.greenBlock
      : EXTRUSION_THEME.neutralBlock;
  const backgroundColor = wall
    ? EXTRUSION_THEME.wallBlock.primary
    : neutral
      ? blockTheme.primary
      : box.owner === 1
        ? player1ColorHex
        : player2ColorHex;
  const darkBorderColor = getDarkBorderColor(box, player1ColorHex, player2ColorHex);
  const isRect = useMemo(
    () => isCellsRectangle(recentCells as Coord[]),
    [recentCells]
  );
  const rectSegment = useMemo(() => {
    if (!isRect || recentCells.length === 0) return null;
    let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;
    for (const c of recentCells) {
      minR = Math.min(minR, c.row);
      maxR = Math.max(maxR, c.row);
      minC = Math.min(minC, c.col);
      maxC = Math.max(maxC, c.col);
    }
    return { minR, maxR, minC, maxC };
  }, [isRect, recentCells]);

  const curvyBorders = useMemo(() => {
    if (isRect || recentCells.length === 0) return [];
    return getCurvyCellBorders(recentCells, blockRect, layout, cellStep, borderRadius);
  }, [isRect, recentCells, blockRect, layout, cellStep, borderRadius]);
  const acted = useRef(false);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => canInteract,
    onMoveShouldSetPanResponder: (_event, gesture) =>
      canInteract && Math.hypot(gesture.dx, gesture.dy) > 5,
    onPanResponderGrant: () => {
      acted.current = false;
    },
    onPanResponderMove: (_event, { dx, dy }) => {
      if (!canInteract || acted.current || Math.hypot(dx, dy) < 14) return;
      const direction = Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? "right" : "left")
        : (dy > 0 ? "down" : "up");
      const action = moves.find((move) => move.direction === direction);
      if (!action) return;
      acted.current = true;
      onAction(action);
    },
    onPanResponderRelease: (_event, gesture) => {
      if (canInteract && !acted.current && Math.hypot(gesture.dx, gesture.dy) < 10) {
        onSelect(box.id);
      }
    },
  }), [canInteract, moves, box.id, onAction, onSelect]);

  return (
    <View
      accessible={!wall}
      accessibilityLabel={
        wall
          ? "Wall obstacle"
          : green
            ? "Green sliding block"
            : neutral
              ? "Blue block"
              : isFrozen
                ? "Player " + box.owner + " block (impacted and frozen)"
                : "Player " + box.owner + " block"
      }
      accessibilityActions={canInteract ? [{ name: "activate", label: "Select block" }] : undefined}
      onAccessibilityAction={canInteract ? () => onSelect(box.id) : undefined}
      style={[
        styles.claimedBlock,
        layout,
        {
          borderRadius: wall ? 0 : borderRadius,
          backgroundColor,
          borderColor: isSelected ? EXTRUSION_THEME.board.frameBg : blockTheme.border,
          borderWidth: isSelected ? 2 : 0,
        },
      ]}
      pointerEvents={wall ? "none" : "auto"}
      {...(wall ? {} : panResponder.panHandlers)}
    >
      {rectSegment && (() => {
        const segLeft = (rectSegment.minC - blockRect.c1) * cellStep;
        const segTop = (rectSegment.minR - blockRect.r1) * cellStep;
        const segWidth = (rectSegment.maxC - rectSegment.minC) * cellStep + cellSize;
        const segHeight = (rectSegment.maxR - rectSegment.minR) * cellStep + cellSize;
        const innerRadius = Math.max(4, borderRadius - 1);

        return (
          <View
            style={[
              styles.recentSegmentInnerBorder,
              {
                left: segLeft + 2,
                top: segTop + 2,
                width: Math.max(0, segWidth - 4),
                height: Math.max(0, segHeight - 4),
                borderColor: darkBorderColor,
                borderRadius: innerRadius,
              },
            ]}
            pointerEvents="none"
          />
        );
      })()}
      {curvyBorders.map((cb) => (
        <View
          key={cb.key}
          style={[
            styles.recentCurvyBorder,
            {
              left: cb.left,
              top: cb.top,
              width: cb.width,
              height: cb.height,
              borderColor: darkBorderColor,
              borderTopWidth: cb.borderTopWidth,
              borderBottomWidth: cb.borderBottomWidth,
              borderLeftWidth: cb.borderLeftWidth,
              borderRightWidth: cb.borderRightWidth,
              borderTopLeftRadius: cb.borderTopLeftRadius,
              borderTopRightRadius: cb.borderTopRightRadius,
              borderBottomLeftRadius: cb.borderBottomLeftRadius,
              borderBottomRightRadius: cb.borderBottomRightRadius,
            },
          ]}
          pointerEvents="none"
        />
      ))}
      {isFrozen && (
        <View
          style={[
            styles.frozenInnerBorder,
            {
              borderRadius: Math.max(2, borderRadius - 2),
            },
          ]}
          pointerEvents="none"
        />
      )}
      {green && <Text style={[styles.greenIcon, { fontSize: Math.min(18, layout.width / 2) }]}>✥</Text>}
    </View>
  );
}

export function GridBoard({
  board,
  legalMoves,
  onTileTap,
  onTileLongPress,
  onMoveBlock,
  onSpawn,
  onExtrude,
  disabled,
  activePlayer,
  player1ColorHex = EXTRUSION_THEME.player1.primary,
  player2ColorHex = EXTRUSION_THEME.player2.primary,
  availableHeight,
  layoutDensity = "normal",
  lastBotMoves = [],
  recentMoves,
}: GridBoardProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [selection, setSelection] = useState<{ id: string; player: Player } | null>(null);

  const activeRecentMoves = useMemo(
    () => recentMoves ?? lastBotMoves ?? [],
    [recentMoves, lastBotMoves]
  );
  const recentSet = useMemo(
    () => new Set(activeRecentMoves.map((c) => `${c.row},${c.col}`)),
    [activeRecentMoves]
  );

  const isTight = layoutDensity === "tight";
  const borderPadding = isTight ? 4 : 5;
  const maxBoardWidth = Math.min(screenWidth - (isTight ? 12 : 16), 460);
  const gridGap = isTight ? 3 : 4;
  const extraSubBoardGap = gridGap * 3;
  const fallbackBoardHeight = Math.max(200, screenHeight - (isTight ? 130 : 160));
  const heightSlack = isTight ? 2 : 4;
  const maxBoardHeight =
    availableHeight && availableHeight > 80
      ? availableHeight - heightSlack
      : fallbackBoardHeight;

  const { columnOffsets, rowOffsets, extraWidth, extraHeight } = useMemo(() => {
    const subBoards = board.subBoards ?? [];
    const columnOffsets = getSubBoardOffsets(subBoards, "c1", "c2", extraSubBoardGap);
    const rowOffsets = getSubBoardOffsets(subBoards, "r1", "r2", extraSubBoardGap);
    return {
      columnOffsets,
      rowOffsets,
      extraWidth: Math.max(0, ...columnOffsets.values()),
      extraHeight: Math.max(0, ...rowOffsets.values()),
    };
  }, [board.subBoards, extraSubBoardGap]);

  const { metrics: fittedMetrics } = fitBoardLayout(
    maxBoardWidth - extraWidth,
    maxBoardHeight - extraHeight,
    board.cols,
    board.rows,
    { padding: borderPadding, gap: gridGap }
  );
  const metrics = {
    ...fittedMetrics,
    cellSize: Math.max(16, Math.floor(fittedMetrics.cellSize)),
  };
  const { width, height } = getBoardContentSize(metrics, board.cols, board.rows);
  const tileRadius = metrics.cellSize * EXTRUSION_THEME.board.tileRadiusRatio;
  const cellStep = metrics.cellSize + metrics.gap;

  const getTileLayout = (row: number, col: number): CellLayout => {
    const layout = getCellLayout(row, col, metrics);
    if (columnOffsets.size <= 1) return layout;

    const subBoard = findSubBoardForCell(board, row, col);
    if (!subBoard) return layout;

    return {
      ...layout,
      left: layout.left + (columnOffsets.get(subBoard) ?? 0),
      top: layout.top + (rowOffsets.get(subBoard) ?? 0),
    };
  };

  const { cellMoves, blockMoves } = useMemo(() => {
    const cellMoves = new Set<number>();
    const blockMoves = new Map<string, BlockMove[]>();
    for (const move of legalMoves) {
      if (move.type === "spawn") {
        cellMoves.add(move.row * board.cols + move.col);
      } else if (move.type === "extrude" || move.type === "slide") {
        const choices = blockMoves.get(move.boxId) ?? [];
        choices.push(move);
        blockMoves.set(move.boxId, choices);
      }
    }
    return { cellMoves, blockMoves };
  }, [board.cols, legalMoves]);

  const getBoxLayout = (box: GameBox): CellLayout => {
    const { r1, c1, r2, c2 } = getBlockRect(box);
    const layout = getTileLayout(r1, c1);
    return {
      ...layout,
      width: layout.width + (c2 - c1) * cellStep,
      height: layout.height + (r2 - r1) * cellStep,
    };
  };

  const onBlockAction = (move: BlockMove) => {
    if (move.type === "slide") onMoveBlock(move.boxId, move.direction);
    else onExtrude?.(move.boxId, move.direction);
  };

  const selectedBox = !disabled && selection?.player === activePlayer ? board.boxes[selection.id] : undefined;
  const selectedMoves = selectedBox && selectedBox.frozenBy === null ? blockMoves.get(selectedBox.id) ?? NO_BLOCK_MOVES : NO_BLOCK_MOVES;
  const selectedLayout = selectedBox && selectedMoves.length > 0 ? getBoxLayout(selectedBox) : null;
  const selectedGreen = selectedBox?.blockType === "movable_green";

  return (
    <View
      style={[
        styles.container,
        {
          width: width + extraWidth,
          height: height + extraHeight,
          borderRadius: Math.max(14, Math.round(tileRadius + borderPadding)),
        },
      ]}
    >
      {Array.from({ length: board.rows }, (_, row) =>
          Array.from({ length: board.cols }, (_, col) => {
            if (board.cellMap[row]?.[col] !== null) return null;
            const zone = getCellTerritoryZone(board, row, col);
            if (zone === "void") return null;

            const canSpawn = cellMoves.has(row * board.cols + col);
            const isSwappedColors = player1ColorHex === EXTRUSION_THEME.player2.primary;
            const territoryZone = zone === "neutral"
              ? null
              : isSwappedColors
                ? (zone === "player1" ? "player2" : "player1")
                : zone;
            const cellBg =
              territoryZone === null
                ? EXTRUSION_THEME.neutral.bg
                : EXTRUSION_THEME[territoryZone].territoryBg;
            const spawn = canSpawn ? () => {
              setSelection(null);
              (onSpawn ?? onTileTap)(row, col);
            } : undefined;

            return (
              <Pressable
                key={`cell-${row}-${col}`}
                style={({ pressed }) => [
                  styles.gridCell,
                  getTileLayout(row, col),
                  { backgroundColor: cellBg, borderRadius: tileRadius },
                  pressed && styles.pressedCell,
                ]}
                disabled={disabled || !spawn}
                accessibilityRole="button"
                accessibilityLabel={`Empty tile, row ${row + 1}, column ${col + 1}`}
                onPress={spawn}
              />
            );
          })
        )}

        {Object.values(board.boxes).map((box) => {
          const rect = getBlockRect(box);
          const boxRecentCells = box.cells.filter((c) => recentSet.has(`${c.row},${c.col}`));
          return (
            <ExtrudedBlockItem
              key={box.id}
              box={box}
              layout={getBoxLayout(box)}
              borderRadius={tileRadius}
              moves={blockMoves.get(box.id) ?? NO_BLOCK_MOVES}
              disabled={disabled}
              player1ColorHex={player1ColorHex}
              player2ColorHex={player2ColorHex}
              isSelected={selectedBox?.id === box.id && selectedMoves.length > 0}
              onSelect={(id) => setSelection((previous) =>
                previous?.id === id && previous.player === activePlayer ? null : { id, player: activePlayer }
              )}
              onAction={onBlockAction}
              recentCells={boxRecentCells}
              cellSize={metrics.cellSize}
              cellStep={cellStep}
              blockRect={rect}
            />
          );
        })}

        {selectedLayout && selectedMoves.map((move) => {
          const { glyph, x, y } = ARROWS[move.direction];
          const left = selectedLayout.left + selectedLayout.width / 2 +
            x * (selectedLayout.width / 2 + gridGap) - HINT_SIZE / 2;
          const top = selectedLayout.top + selectedLayout.height / 2 +
            y * (selectedLayout.height / 2 + gridGap) - HINT_SIZE / 2;
          return (
            <Pressable
              key={move.direction}
              accessibilityRole="button"
              accessibilityLabel={(selectedGreen ? "Slide green block " : "Expand block ") + move.direction}
              onPress={() => onBlockAction(move)}
              style={[styles.directionHint, { left, top }, selectedGreen && styles.greenHint]}
            >
              <Text style={[styles.hintArrow, selectedGreen && styles.greenHintArrow]}>{glyph}</Text>
            </Pressable>
          );
        })}
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: EXTRUSION_THEME.board.canvasBg,
    alignSelf: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  gridCell: {
    position: "absolute",
  },
  pressedCell: {
    opacity: 0.8,
  },
  claimedBlock: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
    overflow: "hidden",
  },
  recentSegmentInnerBorder: {
    position: "absolute",
    borderWidth: RECENT_BORDER_WIDTH,
    backgroundColor: "transparent",
  },
  recentCurvyBorder: {
    position: "absolute",
    backgroundColor: "transparent",
  },
  frozenInnerBorder: {
    position: "absolute",
    top: 2,
    left: 2,
    right: 2,
    bottom: 2,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  directionHint: {
    position: "absolute",
    zIndex: 2,
    width: HINT_SIZE,
    height: HINT_SIZE,
    borderRadius: HINT_SIZE / 2,
    backgroundColor: EXTRUSION_THEME.board.canvasBg,
    borderColor: EXTRUSION_THEME.board.frameBg,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  hintArrow: {
    color: EXTRUSION_THEME.board.frameBg,
    fontSize: 11,
    fontWeight: "900",
    includeFontPadding: false,
  },
  greenIcon: {
    color: EXTRUSION_THEME.greenBlock.icon,
    includeFontPadding: false,
    fontWeight: "800",
  },
  greenHint: {
    backgroundColor: EXTRUSION_THEME.greenBlock.primary,
    borderColor: EXTRUSION_THEME.greenBlock.border,
  },
  greenHintArrow: {
    color: EXTRUSION_THEME.greenBlock.icon,
  },
});
