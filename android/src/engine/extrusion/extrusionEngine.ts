import { GameBoard } from "../../types/board";
import { GameBox, Coord } from "../../types/box";
import { Player } from "../../types/game";
import { SubBoardConfig } from "../../types/campaignBlueprint";
import { EXTRUSION_THEME, PLAYER_1_PRIMARY, PLAYER_2_PRIMARY } from "../../constants/theme/extrusionTheme";

export const EXTRUSION_DIRECTIONS = ["up", "down", "left", "right"] as const;
export type ExtrudeDirection = (typeof EXTRUSION_DIRECTIONS)[number];
export type TerritoryZone = "player1" | "player2" | "neutral";

export type ExtrusionAction =
  | { type: "spawn"; row: number; col: number }
  | { type: "spawn_green"; row: number; col: number }
  | { type: "extrude"; boxId: string; direction: ExtrudeDirection }
  | { type: "slide"; boxId: string; direction: ExtrudeDirection };

export type ExtrusionMove = ExtrusionAction & { player: Player };

export interface RectBounds {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export interface ShrunkBoxPlan {
  box: GameBox;
  remainingCells: Coord[];
  newAnchor: Coord;
  newBounds: RectBounds;
  lostCellsCount: number;
}

export interface ExpansionPlan {
  bounds: RectBounds;
  addedCells: Coord[];
  gulped: GameBox[];
  shrunk: ShrunkBoxPlan[];
}

export type LegalExtrusionAction =
  | (Extract<ExtrusionAction, { type: "spawn" }> & { territoryOwner: Player | null })
  | (Extract<ExtrusionAction, { type: "extrude" }> & { expansion: ExpansionPlan })
  | Extract<ExtrusionAction, { type: "spawn_green" | "slide" }>;

/**
 * Returns sub-boards for a board. If no sub-boards are configured (e.g. Levels 1–10),
 * treats the whole board as a single independent sub-board spanning all rows and cols.
 */
export function getSubBoards(board: GameBoard): SubBoardConfig[] {
  if (board.subBoards && board.subBoards.length > 0) {
    return board.subBoards;
  }
  return [
    {
      id: "main",
      name: "Main Arena",
      r1: 0,
      c1: 0,
      r2: board.rows - 1,
      c2: board.cols - 1,
    },
  ];
}

/**
 * Finds which sub-board a given cell belongs to.
 * Returns null if the cell lies in void space between sub-boards.
 */
export function findSubBoardForCell(
  board: GameBoard,
  row: number,
  col: number
): SubBoardConfig | null {
  const subBoards = getSubBoards(board);
  for (const sb of subBoards) {
    if (row >= sb.r1 && row <= sb.r2 && col >= sb.c1 && col <= sb.c2) {
      return sb;
    }
  }
  return null;
}

/**
 * Finds which sub-board a given block belongs to.
 */
export function findSubBoardForBox(
  board: GameBoard,
  box: GameBox
): SubBoardConfig | null {
  if (!box.cells || box.cells.length === 0) return null;
  const c0 = box.cells[0];
  return findSubBoardForCell(board, c0.row, c0.col);
}

/**
 * Returns initial neutral (white) rows for a single board.
 */
export function computeInitialWhiteRows(rows: number): number[] {
  if (rows % 2 === 1) {
    return [Math.floor(rows / 2)];
  }
  return [];
}

/**
 * Returns the territory zone of a given row on a classic uniform board.
 */
export function getRowTerritoryZone(
  row: number,
  totalRows: number,
  unlockedWhiteRows: number[] | Set<number>
): TerritoryZone {
  const whiteSet = Array.isArray(unlockedWhiteRows)
    ? new Set(unlockedWhiteRows)
    : unlockedWhiteRows;

  if (whiteSet.has(row)) {
    return "neutral";
  }

  const isEven = totalRows % 2 === 0;
  if (isEven) {
    const mid = totalRows / 2;
    return row < mid ? "player1" : "player2";
  } else {
    const mid = Math.floor(totalRows / 2);
    if (row === mid) return "neutral";
    return row < mid ? "player1" : "player2";
  }
}

/**
 * Determines the territory zone of any cell, respecting independent sub-boards.
 * - Top half of sub-board: Player 1 territory.
 * - Bottom half of sub-board: Player 2 territory.
 * - Midline/invaded rows: Neutral white zone.
 * - Cells outside any sub-board: "void".
 */
export function getCellTerritoryZone(
  board: GameBoard,
  row: number,
  col: number,
  unlockedWhiteCells: string[] | Set<string> | undefined = board.unlockedWhiteCells,
  unlockedWhiteRows: number[] | Set<number> | undefined = board.unlockedWhiteRows
): TerritoryZone | "void" {
  const subBoard = findSubBoardForCell(board, row, col);
  if (!subBoard) return "void";
  const legacyRows = (board.subBoards?.length ?? 0) <= 1 ? unlockedWhiteRows : undefined;
  return territoryInSubBoard(subBoard, row, col, unlockedWhiteCells, legacyRows);
}

function includesCell<T>(values: T[] | Set<T> | undefined, value: T): boolean {
  return values instanceof Set ? values.has(value) : values?.includes(value) ?? false;
}

function territoryInSubBoard(
  subBoard: SubBoardConfig,
  row: number,
  col: number,
  whiteCells: string[] | Set<string> | undefined,
  whiteRows: number[] | Set<number> | undefined
): TerritoryZone {
  const midline = (subBoard.r1 + subBoard.r2) / 2;
  if (
    row === midline ||
    includesCell(whiteRows, row) ||
    includesCell(whiteCells, `${row},${col}`)
  ) return "neutral";
  return row < midline ? "player1" : "player2";
}

/**
 * Computes dynamically unlocked white cells and rows across all sub-boards.
 * When a player invades into the opponent's territory of an independent sub-board,
 * the rows up to their furthest block in that sub-board turn neutral white!
 */
export function computeUnlockedWhiteState(
  board: GameBoard,
  previouslyUnlockedCells: string[] = [],
  previouslyUnlockedRows: number[] = []
): { unlockedWhiteRows: number[]; unlockedWhiteCells: string[] } {
  const whiteCellSet = new Set<string>(previouslyUnlockedCells);
  const whiteRowSet = new Set<number>(previouslyUnlockedRows);

  const subBoards = getSubBoards(board);
  const boxes = Object.values(board.boxes);

  for (const sb of subBoards) {
    const sbRows = sb.r2 - sb.r1 + 1;
    const isEven = sbRows % 2 === 0;
    const p1BaseMax = sb.r1 + (isEven ? sbRows / 2 - 1 : Math.floor(sbRows / 2) - 1);
    const p2BaseMin = sb.r1 + (isEven ? sbRows / 2 : Math.floor(sbRows / 2) + 1);

    if (!isEven) {
      const midRow = sb.r1 + Math.floor(sbRows / 2);
      for (let c = sb.c1; c <= sb.c2; c++) {
        whiteCellSet.add(`${midRow},${c}`);
      }
      whiteRowSet.add(midRow);
    }

    let maxP1Row = -1;
    let minP2Row = sb.r2 + 1;

    for (const box of boxes) {
      if (box.owner === 1) {
        for (const cell of box.cells) {
          if (cell.col >= sb.c1 && cell.col <= sb.c2 && cell.row >= sb.r1 && cell.row <= sb.r2) {
            if (cell.row > maxP1Row) maxP1Row = cell.row;
          }
        }
      } else if (box.owner === 2) {
        for (const cell of box.cells) {
          if (cell.col >= sb.c1 && cell.col <= sb.c2 && cell.row >= sb.r1 && cell.row <= sb.r2) {
            if (cell.row < minP2Row) minP2Row = cell.row;
          }
        }
      }
    }

    // Player 1 invaded Player 2's territory of this sub-board
    if (maxP1Row >= p2BaseMin) {
      for (let r = p2BaseMin; r <= maxP1Row; r++) {
        for (let c = sb.c1; c <= sb.c2; c++) {
          whiteCellSet.add(`${r},${c}`);
        }
        whiteRowSet.add(r);
      }
    }

    // Player 2 invaded Player 1's territory of this sub-board
    if (minP2Row <= p1BaseMax) {
      for (let r = minP2Row; r <= p1BaseMax; r++) {
        for (let c = sb.c1; c <= sb.c2; c++) {
          whiteCellSet.add(`${r},${c}`);
        }
        whiteRowSet.add(r);
      }
    }
  }

  return {
    unlockedWhiteRows: Array.from(whiteRowSet).sort((a, b) => a - b),
    unlockedWhiteCells: Array.from(whiteCellSet),
  };
}

export function computeUnlockedWhiteRows(
  totalRows: number,
  board: GameBoard,
  previouslyUnlocked: number[] = []
): number[] {
  const result = computeUnlockedWhiteState(
    board,
    board.unlockedWhiteCells ?? [],
    previouslyUnlocked
  );
  return result.unlockedWhiteRows;
}

function getTerritoryOwner(zone: TerritoryZone): Player | null {
  return zone === "player1" ? 1 : zone === "player2" ? 2 : null;
}

export function canSpawnAt(
  board: GameBoard,
  row: number,
  col: number,
  _player?: Player,
  unlockedWhiteRows = board.unlockedWhiteRows,
  unlockedWhiteCells = board.unlockedWhiteCells
): boolean {
  return board.cellMap[row]?.[col] === null &&
    getCellTerritoryZone(board, row, col, unlockedWhiteCells, unlockedWhiteRows) !== "void";
}

export function getBlockRect(box: GameBox): RectBounds {
  let r1 = Infinity;
  let c1 = Infinity;
  let r2 = -Infinity;
  let c2 = -Infinity;

  for (const cell of box.cells) {
    r1 = Math.min(r1, cell.row);
    c1 = Math.min(c1, cell.col);
    r2 = Math.max(r2, cell.row);
    c2 = Math.max(c2, cell.col);
  }

  return box.cells.length > 0 ? { r1, c1, r2, c2 } : { r1: 0, c1: 0, r2: 0, c2: 0 };
}

function getStripBounds(rect: RectBounds, direction: ExtrudeDirection): RectBounds {
  switch (direction) {
    case "up":
      return { ...rect, r1: rect.r1 - 1, r2: rect.r1 - 1 };
    case "down":
      return { ...rect, r1: rect.r2 + 1, r2: rect.r2 + 1 };
    case "left":
      return { ...rect, c1: rect.c1 - 1, c2: rect.c1 - 1 };
    case "right":
      return { ...rect, c1: rect.c2 + 1, c2: rect.c2 + 1 };
  }
}

function cellsInRect({ r1, c1, r2, c2 }: RectBounds): Coord[] {
  const cells: Coord[] = [];
  for (let row = r1; row <= r2; row++) {
    for (let col = c1; col <= c2; col++) {
      cells.push({ row, col });
    }
  }
  return cells;
}

export function getTargetStrip(box: GameBox, direction: ExtrudeDirection): Coord[] {
  return cellsInRect(getStripBounds(getBlockRect(box), direction));
}

export function isCellsRectangle(cells: Coord[]): boolean {
  if (cells.length === 0) return false;
  let r1 = Infinity;
  let c1 = Infinity;
  let r2 = -Infinity;
  let c2 = -Infinity;
  const set = new Set<string>();
  for (const cell of cells) {
    r1 = Math.min(r1, cell.row);
    c1 = Math.min(c1, cell.col);
    r2 = Math.max(r2, cell.row);
    c2 = Math.max(c2, cell.col);
    set.add(`${cell.row},${cell.col}`);
  }
  const expectedCount = (r2 - r1 + 1) * (c2 - c1 + 1);
  if (cells.length !== expectedCount || set.size !== expectedCount) return false;
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      if (!set.has(`${r},${c}`)) return false;
    }
  }
  return true;
}

function unionBounds(a: RectBounds, b: RectBounds): RectBounds {
  return {
    r1: Math.min(a.r1, b.r1),
    c1: Math.min(a.c1, b.c1),
    r2: Math.max(a.r2, b.r2),
    c2: Math.max(a.c2, b.c2),
  };
}

function fitsGrowthLimit(bounds: RectBounds, subBoard: SubBoardConfig): boolean {
  const blockHeight = bounds.r2 - bounds.r1 + 1;
  const blockWidth = bounds.c2 - bounds.c1 + 1;
  const subBoardHeight = subBoard.r2 - subBoard.r1 + 1;
  const subBoardWidth = subBoard.c2 - subBoard.c1 + 1;

  return (
    bounds.r1 >= subBoard.r1 &&
    bounds.r2 <= subBoard.r2 &&
    bounds.c1 >= subBoard.c1 &&
    bounds.c2 <= subBoard.c2 &&
    (subBoardHeight <= 1 || blockHeight < subBoardHeight) &&
    (subBoardWidth <= 1 || blockWidth < subBoardWidth)
  );
}

export function isBlockMaxDimension(board: GameBoard, box: GameBox): boolean {
  if (box.cells.length === 0) return false;
  const subBoard = findSubBoardForBox(board, box);
  if (!subBoard) return false;
  const rect = getBlockRect(box);
  const blockHeight = rect.r2 - rect.r1 + 1;
  const blockWidth = rect.c2 - rect.c1 + 1;
  const subBoardHeight = subBoard.r2 - subBoard.r1 + 1;
  const subBoardWidth = subBoard.c2 - subBoard.c1 + 1;
  const maxHeight = subBoardHeight > 1 ? subBoardHeight - 1 : 1;
  const maxWidth = subBoardWidth > 1 ? subBoardWidth - 1 : 1;
  return blockHeight >= maxHeight || blockWidth >= maxWidth;
}

function planExpansion(
  board: GameBoard,
  box: GameBox,
  direction: ExtrudeDirection,
  original: RectBounds,
  subBoard: SubBoardConfig
): ExpansionPlan | null {
  if (box.blockType === "wall" || box.blockType === "movable_green" || box.frozenBy !== null) return null;

  const strip = getStripBounds(original, direction);
  const bounds = unionBounds(original, strip);
  if (!fitsGrowthLimit(bounds, subBoard)) return null;

  const addedCells: Coord[] = [];
  const targetCellsMap = new Map<string, Coord[]>();

  for (let row = strip.r1; row <= strip.r2; row++) {
    for (let col = strip.c1; col <= strip.c2; col++) {
      const cell = { row, col };
      addedCells.push(cell);

      const id = board.cellMap[row]?.[col];
      if (id === null) {
        continue;
      }
      if (id === undefined || id === box.id) return null;

      const target = board.boxes[id];
      if (!target) return null;

      // Only blocks created by players (owner !== null && blockType === "standard") can be gulped.
      // Blue neutral blocks, green sliding blocks, wall blocks, etc. can never be gulped.
      if (target.owner === null || target.blockType !== "standard") return null;

      // Non-player blocks (box.owner === null) cannot gulp any block.
      if (box.owner === null) return null;

      // A block which has reached maximum width or maximum height (either one or both) cannot be gulped!
      if (isBlockMaxDimension(board, target)) return null;

      const list = targetCellsMap.get(id) ?? [];
      list.push(cell);
      targetCellsMap.set(id, list);
    }
  }

  const gulped: GameBox[] = [];
  const shrunk: ShrunkBoxPlan[] = [];

  for (const [targetId, cellsInStrip] of targetCellsMap) {
    const target = board.boxes[targetId];
    if (!target) return null;

    const stripKeySet = new Set(cellsInStrip.map((c) => `${c.row},${c.col}`));
    const remainingCells = target.cells.filter((c) => !stripKeySet.has(`${c.row},${c.col}`));

    if (remainingCells.length === 0) {
      gulped.push(target);
    } else {
      if (!isCellsRectangle(remainingCells)) {
        return null;
      }
      let r1 = Infinity;
      let c1 = Infinity;
      let r2 = -Infinity;
      let c2 = -Infinity;
      for (const c of remainingCells) {
        r1 = Math.min(r1, c.row);
        c1 = Math.min(c1, c.col);
        r2 = Math.max(r2, c.row);
        c2 = Math.max(c2, c.col);
      }
      shrunk.push({
        box: target,
        remainingCells,
        newAnchor: { row: r1, col: c1 },
        newBounds: { r1, c1, r2, c2 },
        lostCellsCount: cellsInStrip.length,
      });
    }
  }

  return { bounds, addedCells, gulped, shrunk };
}

export function getExpansionPlan(
  board: GameBoard,
  box: GameBox,
  direction: ExtrudeDirection
): ExpansionPlan | null {
  if (box.blockType === "movable_green" || box.blockType === "wall" || box.cells.length === 0 || box.frozenBy !== null) return null;
  const subBoard = findSubBoardForBox(board, box);
  return subBoard ? planExpansion(board, box, direction, getBlockRect(box), subBoard) : null;
}

export function canExpandBlock(
  board: GameBoard,
  box: GameBox,
  direction: ExtrudeDirection,
  player?: Player
): boolean {
  if (box.frozenBy !== null) return false;
  if (player !== undefined && box.owner !== null && box.owner !== player) return false;
  return getExpansionPlan(board, box, direction) !== null;
}

export function getValidExtrudeDirections(
  board: GameBoard,
  box: GameBox
): ExtrudeDirection[] {
  if (box.blockType === "movable_green" || box.blockType === "wall" || box.cells.length === 0 || box.frozenBy !== null) return [];
  const subBoard = findSubBoardForBox(board, box);
  if (!subBoard) return [];
  const rect = getBlockRect(box);
  return EXTRUSION_DIRECTIONS.filter((direction) =>
    planExpansion(board, box, direction, rect, subBoard) !== null
  );
}

const STEP: Record<ExtrudeDirection, Coord> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

export function getSlideTarget(box: GameBox, direction: ExtrudeDirection): Coord | null {
  const from = box.cells[0];
  if (box.blockType !== "movable_green" || box.owner !== null || box.cells.length !== 1) {
    return null;
  }
  const step = STEP[direction];
  return { row: from.row + step.row, col: from.col + step.col };
}

export function canMoveBlock(board: GameBoard, box: GameBox, direction: ExtrudeDirection): boolean {
  if (box.frozenBy !== null) return false;
  const to = getSlideTarget(box, direction);
  if (!to || board.cellMap[to.row]?.[to.col] !== null) return false;
  const subBoard = findSubBoardForBox(board, box);
  return !!subBoard && to.row >= subBoard.r1 && to.row <= subBoard.r2 &&
    to.col >= subBoard.c1 && to.col <= subBoard.c2;
}

/**
 * Legal actions on a turn.
 * If `player` is provided, excludes expanding the opponent's boxes
 * (players can expand their own boxes, neutral blue boxes, or slide green blocks,
 * and clicking an empty tile in the opponent's region spawns a block for that region's owner).
 */
export function getLegalExtrusionActions(
  board: GameBoard,
  unlockedWhiteRows = board.unlockedWhiteRows,
  unlockedWhiteCells = board.unlockedWhiteCells,
  player?: Player
): LegalExtrusionAction[] {
  if (isBoardCompletelyFull(board)) return [];
  const moves: LegalExtrusionAction[] = [];
  const subBoards = getSubBoards(board);
  const whiteRows = subBoards.length === 1 ? new Set(unlockedWhiteRows) : undefined;
  const whiteCells = new Set(unlockedWhiteCells);

  for (const subBoard of subBoards) {
    for (let row = subBoard.r1; row <= subBoard.r2; row++) {
      for (let col = subBoard.c1; col <= subBoard.c2; col++) {
        if (board.cellMap[row]?.[col] !== null) continue;
        const zone = territoryInSubBoard(subBoard, row, col, whiteCells, whiteRows);
        moves.push({ type: "spawn", row, col, territoryOwner: getTerritoryOwner(zone) });
      }
    }
  }

  for (const box of Object.values(board.boxes)) {
    if (box.blockType === "wall" || box.frozenBy !== null) continue;
    if (box.blockType === "movable_green") {
      for (const direction of EXTRUSION_DIRECTIONS) {
        if (canMoveBlock(board, box, direction)) {
          moves.push({ type: "slide", boxId: box.id, direction });
        }
      }
      continue;
    }

    if (player !== undefined && box.owner !== null && box.owner !== player) continue;

    const subBoard = findSubBoardForBox(board, box);
    if (!subBoard) continue;
    const rect = getBlockRect(box);
    for (const direction of EXTRUSION_DIRECTIONS) {
      const expansion = planExpansion(board, box, direction, rect, subBoard);
      if (expansion) moves.push({ type: "extrude", boxId: box.id, direction, expansion });
    }
  }

  return moves;
}

export function getActionOwner(
  board: GameBoard,
  action: LegalExtrusionAction,
  actor: Player
): Player | null {
  if (action.type === "spawn") return action.territoryOwner ?? actor;
  if (action.type === "extrude") return board.boxes[action.boxId]?.owner ?? null;
  return null;
}

export function hasPlayerOwnLegalMove(board: GameBoard, player: Player): boolean {
  return getLegalExtrusionActions(board, board.unlockedWhiteRows, board.unlockedWhiteCells, player).some(
    (move) => getActionOwner(board, move, player) === player
  );
}

export function hasAnyPlayableMoveOnBoard(
  board: GameBoard,
  unlockedWhiteRows = board.unlockedWhiteRows,
  unlockedWhiteCells = board.unlockedWhiteCells
): boolean {
  if (isBoardCompletelyFull(board)) return false;
  return (
    getLegalExtrusionActions(board, unlockedWhiteRows, unlockedWhiteCells, 1).length > 0 ||
    getLegalExtrusionActions(board, unlockedWhiteRows, unlockedWhiteCells, 2).length > 0
  );
}

export function hasPlayerAnyLegalMove(
  board: GameBoard,
  player: Player,
  unlockedWhiteRows = board.unlockedWhiteRows,
  unlockedWhiteCells = board.unlockedWhiteCells
): boolean {
  if (isBoardCompletelyFull(board)) return false;
  return getLegalExtrusionActions(board, unlockedWhiteRows, unlockedWhiteCells, player).length > 0;
}

export function unfreezePlayerBlocks(board: GameBoard, finishedPlayer: Player): GameBoard {
  let hasFrozen = false;
  for (const box of Object.values(board.boxes)) {
    if (box.owner === finishedPlayer && box.frozenBy !== null) {
      hasFrozen = true;
      break;
    }
  }
  if (!hasFrozen) return board;

  const nextBoxes = { ...board.boxes };
  for (const box of Object.values(board.boxes)) {
    if (box.owner === finishedPlayer && box.frozenBy !== null) {
      nextBoxes[box.id] = { ...box, frozenBy: null };
    }
  }
  return { ...board, boxes: nextBoxes };
}

function updateBox(
  board: GameBoard,
  box: GameBox,
  occupied: Coord[],
  vacated?: Coord,
  gulped: GameBox[] = [],
  shrunk: ShrunkBoxPlan[] = []
): GameBoard {
  const cellMap = [...board.cellMap];
  const setCell = ({ row, col }: Coord, id: string | null) => {
    if (cellMap[row] === board.cellMap[row]) cellMap[row] = [...board.cellMap[row]];
    cellMap[row][col] = id;
  };
  if (vacated) setCell(vacated, null);
  for (const cell of occupied) setCell(cell, box.id);
  const boxes = { ...board.boxes, [box.id]: box };
  for (const target of gulped) delete boxes[target.id];
  for (const item of shrunk) {
    const isOpponentImpacted = box.owner !== null && item.box.owner !== null && item.box.owner !== box.owner;
    boxes[item.box.id] = {
      ...item.box,
      cells: item.remainingCells,
      anchor: item.newAnchor,
      size: item.remainingCells.length,
      count: item.remainingCells.length,
      captureThreshold: item.remainingCells.length,
      frozenBy: isOpponentImpacted ? box.owner : item.box.frozenBy,
    };
  }
  return { ...board, cellMap, boxes };
}

function placeSingleBlock(board: GameBoard, row: number, col: number, owner: Player) {
  // Plans can refer to a new block on their second action, so IDs must be repeatable.
  const prefix = "spawn-" + row + "-" + col;
  let id = prefix;
  for (let n = 2; board.boxes[id]; n++) id = prefix + "-" + n;

  const cell = { row, col };
  const box: GameBox = {
    id,
    blockType: "standard",
    size: 1,
    captureThreshold: 1,
    cells: [cell],
    anchor: cell,
    shape: "single",
    count: 1,
    owner,
    claimedBy: owner,
    frozenBy: null,
    baseColor: owner === 1 ? PLAYER_1_PRIMARY : PLAYER_2_PRIMARY,
  };
  return { board: updateBox(board, box, [cell]), boxId: id };
}

export function executeSpawn(
  board: GameBoard,
  row: number,
  col: number,
  player: Player,
  unlockedWhiteRows = board.unlockedWhiteRows ?? [],
  unlockedWhiteCells = board.unlockedWhiteCells
) {
  if (board.cellMap[row]?.[col] !== null) return null;
  const zone = getCellTerritoryZone(board, row, col, unlockedWhiteCells, unlockedWhiteRows);
  if (zone === "void") return null;

  const result = placeSingleBlock(board, row, col, getTerritoryOwner(zone) ?? player);
  const whiteState = { unlockedWhiteRows, unlockedWhiteCells: unlockedWhiteCells ?? [] };
  return { ...result, board: { ...result.board, ...whiteState }, ...whiteState };
}

export function executeExtrusion(
  board: GameBoard,
  boxId: string,
  direction: ExtrudeDirection,
  player?: Player,
  unlockedWhiteRows = board.unlockedWhiteRows ?? [],
  unlockedWhiteCells = board.unlockedWhiteCells ?? []
) {
  const original = board.boxes[boxId];
  if (!original) return null;
  if (player !== undefined && original.owner !== null && original.owner !== player) return null;
  const plan = getExpansionPlan(board, original, direction);
  if (!plan) return null;

  const { bounds, addedCells, gulped, shrunk } = plan;
  const cells = [...original.cells, ...addedCells];
  const size = cells.length;
  const box = {
    ...original,
    cells,
    anchor: { row: bounds.r1, col: bounds.c1 },
    size,
    count: size,
    captureThreshold: size,
  };
  const nextBoard = updateBox(board, box, addedCells, undefined, gulped, shrunk);
  const whiteState = box.owner === null
    ? { unlockedWhiteRows, unlockedWhiteCells }
    : computeUnlockedWhiteState(nextBoard, unlockedWhiteCells, unlockedWhiteRows);

  return { board: { ...nextBoard, ...whiteState }, box, addedCells, ...whiteState };
}

export function executeMoveBlock(board: GameBoard, box: GameBox, direction: ExtrudeDirection) {
  if (!canMoveBlock(board, box, direction)) return null;
  const destination = getSlideTarget(box, direction);
  if (!destination) return null;
  const source = box.cells[0];
  if (board.cellMap[source.row]?.[source.col] !== box.id) return null;
  const moved = { ...box, cells: [destination], anchor: destination };
  return {
    board: updateBox(board, moved, [destination], source),
    changedCells: [destination],
  };
}

export function executeExtrusionAction(
  board: GameBoard,
  action: ExtrusionAction,
  player: Player
): { board: GameBoard; changedCells: Coord[] } | null {
  switch (action.type) {
    case "spawn": {
      const { row, col } = action;
      const result = executeSpawn(board, row, col, player);
      return result ? { board: result.board, changedCells: [{ row, col }] } : null;
    }
    case "spawn_green": {
      return null;
    }
    case "extrude": {
      const result = executeExtrusion(board, action.boxId, action.direction, player);
      return result ? { board: result.board, changedCells: result.addedCells } : null;
    }
    case "slide": {
      const box = board.boxes[action.boxId];
      return box ? executeMoveBlock(board, box, action.direction) : null;
    }
  }
}

export function isBoardCompletelyFull(board: GameBoard): boolean {
  for (const subBoard of getSubBoards(board)) {
    for (let row = subBoard.r1; row <= subBoard.r2; row++) {
      for (let col = subBoard.c1; col <= subBoard.c2; col++) {
        if (board.cellMap[row]?.[col] === null) return false;
      }
    }
  }
  return true;
}

export function computeExtrusionScores(board: GameBoard): {
  player1Score: number;
  player2Score: number;
  totalCells: number;
} {
  let player1Score = 0;
  let player2Score = 0;
  for (const box of Object.values(board.boxes)) {
    if (box.blockType === "wall") continue;
    if (box.owner === 1) player1Score += box.cells.length;
    if (box.owner === 2) player2Score += box.cells.length;
  }

  const wallCells = Object.values(board.boxes)
    .filter((box) => box.blockType === "wall")
    .reduce((sum, box) => sum + box.cells.length, 0);

  const totalCells = Math.max(
    1,
    getSubBoards(board).reduce(
      (sum, sb) => sum + (sb.r2 - sb.r1 + 1) * (sb.c2 - sb.c1 + 1),
      0
    ) - wallCells
  );
  return { player1Score, player2Score, totalCells };
}
