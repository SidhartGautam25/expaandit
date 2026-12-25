import type { CampaignBlueprint, NeutralBlockDef } from "../types/campaignBlueprint";

const OPENING_GREEN_BLOCKS: NeutralBlockDef[] = [
  { r1: 4, c1: 2, blockType: "movable_green" },
  { r1: 5, c1: 3, blockType: "movable_green" },
];

/**
 * Main campaign stages (1–30) — all unified to 10×6 territorial grid.
 * Stages 1–10: Plain 10×6 arena (player blocks only, escalating bot difficulty 1–10).
 * Stages 11–20: Original stages 1–10 (green sliding blocks, blue neutral blocks, wall blocks).
 * Stages 21–30: Original stages 11–20 (multi sub-board arenas).
 */
export const CAMPAIGN_BLUEPRINTS: CampaignBlueprint[] = [
  // ── Stage 0: Interactive Rules Guide ──
  {
    id: "campaign-0",
    campaignNumber: 0,
    name: "How to Play",
    description: "Interactive 5-step guide: learn your region, how to expand, and the freeze rule!",
    rows: 10,
    cols: 6,
    botDifficulty: 1,
  },

  // ── Stages 1–10: Plain 10×6 Battlefield (No Extra Blocks, Growing Difficulty 1–10) ──
  {
    id: "campaign-1",
    campaignNumber: 1,
    name: "Open Field",
    description: "A pure 10×6 arena with no extra blocks. Learn the basics against a beginner bot.",
    rows: 10,
    cols: 6,
    botDifficulty: 1,
  },
  {
    id: "campaign-2",
    campaignNumber: 2,
    name: "Clear Horizon",
    description: "Same open 10×6 grid with a slightly sharper bot opponent.",
    rows: 10,
    cols: 6,
    botDifficulty: 2,
  },
  {
    id: "campaign-3",
    campaignNumber: 3,
    name: "Steady March",
    description: "Pure territory expansion as the bot begins planning ahead.",
    rows: 10,
    cols: 6,
    botDifficulty: 3,
  },
  {
    id: "campaign-4",
    campaignNumber: 4,
    name: "Frontier Push",
    description: "Control the open midline before the bot locks down space.",
    rows: 10,
    cols: 6,
    botDifficulty: 4,
  },
  {
    id: "campaign-5",
    campaignNumber: 5,
    name: "Center Clash",
    description: "An unblocked 10×6 duel against a disciplined mid-tier bot.",
    rows: 10,
    cols: 6,
    botDifficulty: 5,
  },
  {
    id: "campaign-6",
    campaignNumber: 6,
    name: "Pure Tactics",
    description: "No obstacles, no shortcuts—outmaneuver a strategic bot.",
    rows: 10,
    cols: 6,
    botDifficulty: 6,
  },
  {
    id: "campaign-7",
    campaignNumber: 7,
    name: "Deep Front",
    description: "Every tap counts on the open grid as the bot looks several moves ahead.",
    rows: 10,
    cols: 6,
    botDifficulty: 7,
  },
  {
    id: "campaign-8",
    campaignNumber: 8,
    name: "Iron Line",
    description: "Defend against freeze traps and aggressive invasions on an open board.",
    rows: 10,
    cols: 6,
    botDifficulty: 8,
  },
  {
    id: "campaign-9",
    campaignNumber: 9,
    name: "Master Plain",
    description: "High-level territorial warfare with nowhere to hide.",
    rows: 10,
    cols: 6,
    botDifficulty: 9,
  },
  {
    id: "campaign-10",
    campaignNumber: 10,
    name: "Grand Arena",
    description: "Peak bot intelligence on a pure 10×6 board before special blocks appear.",
    rows: 10,
    cols: 6,
    botDifficulty: 10,
  },

  // ── Stages 11–14 (previously 1–4): 10×6 Battlefield with Sliding Green Blocks ──
  {
    id: "campaign-11",
    campaignNumber: 11,
    name: "First Steps",
    description: "Learn the basics on a 10×6 grid. The bot makes plenty of mistakes.",
    rows: 10,
    cols: 6,
    botDifficulty: 1,
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },
  {
    id: "campaign-12",
    campaignNumber: 12,
    name: "Warming Up",
    description: "Same 10×6 board with a bot that favors the frontier.",
    rows: 10,
    cols: 6,
    botDifficulty: 2,
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },
  {
    id: "campaign-13",
    campaignNumber: 13,
    name: "Grid Master",
    description: "Master the 10×6 grid as the competition heats up.",
    rows: 10,
    cols: 6,
    botDifficulty: 2,
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },
  {
    id: "campaign-14",
    campaignNumber: 14,
    name: "Twin Plots",
    description: "Battle across the 10×6 board. Watch out for bot incursions.",
    rows: 10,
    cols: 6,
    botDifficulty: 3,
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },

  // ── Stage 15 (previously 5): Introduction of Neutral Blue Block at the Center ──
  {
    id: "campaign-15",
    campaignNumber: 15,
    name: "Center Core",
    description: "A neutral blue block sits at the center! Both players can extrude it, but it gives no points.",
    rows: 10,
    cols: 6,
    botDifficulty: 3,
    // 1 center 2×2 block at the exact midline center (rows 4–5, cols 2–3)
    neutralBlocks: [
      { r1: 4, c1: 2, r2: 5, c2: 3 },
      { r1: 4, c1: 1, blockType: "movable_green" },
      { r1: 5, c1: 4, blockType: "movable_green" },
    ],
  },

  // ── Stage 16 (previously 6): Two Neutral Blue Blocks (Symmetrically Placed) ──
  {
    id: "campaign-16",
    campaignNumber: 16,
    name: "Twin Monoliths",
    description: "Two neutral blue blocks placed symmetrically so neither player is favored.",
    rows: 10,
    cols: 6,
    botDifficulty: 4,
    neutralBlocks: [
      { r1: 3, c1: 2 }, // P1 territory center
      { r1: 6, c1: 3 }, // P2 territory center (180° symmetric)
      ...OPENING_GREEN_BLOCKS,
    ],
  },

  // ── Stage 17 (previously 7): Neutral Blue Blocks & Black Wall Blocks (Corner Cuts) ──
  {
    id: "campaign-17",
    campaignNumber: 17,
    name: "Corner Cuts",
    description: "Neutral blue blocks guard the wings, while black wall blocks merge into the border cutting off the corners.",
    rows: 10,
    cols: 6,
    botDifficulty: 5,
    neutralBlocks: [
      { r1: 2, c1: 1 }, // P1 outer wing
      { r1: 7, c1: 4 }, // P2 outer wing (180° symmetric)
      { r1: 0, c1: 0, blockType: "wall" }, // Corner wall merging into border
      { r1: 9, c1: 5, blockType: "wall" }, // Opposite corner wall merging into border
    ],
  },

  // ── Stage 18 (previously 8): Four Neutral Blue Blocks (Pillars / Fortress Gates) ──
  {
    id: "campaign-18",
    campaignNumber: 18,
    name: "The Pillars",
    description: "Four blue pillars and two sliding green blocks shape the middle lanes.",
    rows: 10,
    cols: 6,
    botDifficulty: 6,
    neutralBlocks: [
      { r1: 2, c1: 1 },
      { r1: 2, c1: 4 },
      { r1: 7, c1: 1 },
      { r1: 7, c1: 4 },
      { r1: 4, c1: 2, blockType: "movable_green" },
      { r1: 5, c1: 3, blockType: "movable_green" },
    ],
  },

  // ── Stage 19 (previously 9): Four Neutral Blue Blocks (Staggered Diagonal Maze) ──
  {
    id: "campaign-19",
    campaignNumber: 19,
    name: "Staggered Maze",
    description: "Diagonally offset obstacles prevent easy rectangular planning across all quadrants.",
    rows: 10,
    cols: 6,
    botDifficulty: 6,
    neutralBlocks: [
      { r1: 1, c1: 2 },
      { r1: 3, c1: 4 },
      { r1: 6, c1: 1 },
      { r1: 8, c1: 3 },
      ...OPENING_GREEN_BLOCKS,
    ],
  },

  // ── Stage 20 (previously 10): Four Blue Blocks & Black Edge Walls (Frontier Border Pinch) ──
  {
    id: "campaign-20",
    campaignNumber: 20,
    name: "Border Gateways",
    description: "Four blue blocks pinch the midline crossing, flanked by black wall blocks merging into the border.",
    rows: 10,
    cols: 6,
    botDifficulty: 6,
    neutralBlocks: [
      { r1: 4, c1: 1 },
      { r1: 4, c1: 4 },
      { r1: 5, c1: 1 },
      { r1: 5, c1: 4 },
      { r1: 4, c1: 0, blockType: "wall" },
      { r1: 5, c1: 5, blockType: "wall" },
    ],
  },

  // ── Multi Sub-Board Stages (21–30, previously 11–20) ──
  // Each sub-board functions independently with its own territory and midline.
  // Expansions and slides stay inside the block's sub-board.

  // ── Stages 21–23 (previously 11–13): Two Independent Sub-Boards (Different Sizes) ──
  {
    id: "campaign-21",
    campaignNumber: 21,
    name: "Twin Channels",
    description: "Two independent sub-boards (10×3 & 8×3). Fight across two fronts simultaneously.",
    rows: 10,
    cols: 6,
    botDifficulty: 7,
    subBoards: [
      { id: "sb-1", name: "Left Front", r1: 0, c1: 0, r2: 9, c2: 2 },
      { id: "sb-2", name: "Right Front", r1: 1, c1: 3, r2: 8, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 4, c1: 0, blockType: "movable_green" },
      { r1: 5, c1: 2, blockType: "movable_green" },
    ],
  },
  {
    id: "campaign-22",
    campaignNumber: 22,
    name: "Asymmetric Arenas",
    description: "A narrow lane with sliding green blocks runs alongside a wider field.",
    rows: 10,
    cols: 6,
    botDifficulty: 7,
    subBoards: [
      { id: "sb-1", name: "Narrow Gate", r1: 0, c1: 0, r2: 9, c2: 1 },
      { id: "sb-2", name: "Grand Field", r1: 0, c1: 2, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 4, c1: 0, blockType: "movable_green" },
      { r1: 5, c1: 1, blockType: "movable_green" },
    ],
  },
  {
    id: "campaign-23",
    campaignNumber: 23,
    name: "Dual Bastions",
    description: "Two independent arenas (8×3 & 10×3) with neutral barrier blocks in each.",
    rows: 10,
    cols: 6,
    botDifficulty: 7,
    subBoards: [
      { id: "sb-1", name: "West Bastion", r1: 1, c1: 0, r2: 8, c2: 2 },
      { id: "sb-2", name: "East Citadel", r1: 0, c1: 3, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 4, c1: 1 },
      { r1: 5, c1: 4 },
      { r1: 4, c1: 3, blockType: "movable_green" },
      { r1: 5, c1: 5, blockType: "movable_green" },
    ],
  },

  // ── Stages 24–27 (previously 14–17): Three Independent Sub-Boards (Different Sizes) ──
  {
    id: "campaign-24",
    campaignNumber: 24,
    name: "Triple Corridors",
    description: "Three independent lane sub-boards (10×2, 8×2, and 10×2). Manage three battle lines.",
    rows: 10,
    cols: 6,
    botDifficulty: 8,
    subBoards: [
      { id: "sb-1", name: "West Lane", r1: 0, c1: 0, r2: 9, c2: 1 },
      { id: "sb-2", name: "Center Spine", r1: 1, c1: 2, r2: 8, c2: 3 },
      { id: "sb-3", name: "East Lane", r1: 0, c1: 4, r2: 9, c2: 5 },
    ],
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },
  {
    id: "campaign-25",
    campaignNumber: 25,
    name: "The Citadel & Wings",
    description: "Three sub-boards of varying heights (8×2, 10×2, 6×2). Flank the grand central keep.",
    rows: 10,
    cols: 6,
    botDifficulty: 8,
    subBoards: [
      { id: "sb-1", name: "Left Flank", r1: 1, c1: 0, r2: 8, c2: 1 },
      { id: "sb-2", name: "High Keep", r1: 0, c1: 2, r2: 9, c2: 3 },
      { id: "sb-3", name: "Right Flank", r1: 2, c1: 4, r2: 7, c2: 5 },
    ],
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },
  {
    id: "campaign-26",
    campaignNumber: 26,
    name: "Triad Bastion",
    description: "The center has a blue obstacle, and green blocks can shift the outer lanes.",
    rows: 10,
    cols: 6,
    botDifficulty: 8,
    subBoards: [
      { id: "sb-1", name: "Outer Left", r1: 0, c1: 0, r2: 9, c2: 1 },
      { id: "sb-2", name: "Center Core", r1: 1, c1: 2, r2: 8, c2: 3 },
      { id: "sb-3", name: "Outer Right", r1: 0, c1: 4, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 4, c1: 2 },
      { r1: 4, c1: 0, blockType: "movable_green" },
      { r1: 5, c1: 5, blockType: "movable_green" },
    ],
  },
  {
    id: "campaign-27",
    campaignNumber: 27,
    name: "Triptych Arena",
    description: "Three staggered sub-boards (6×2, 10×2, and 8×2). Coordinate extrusion across fronts.",
    rows: 10,
    cols: 6,
    botDifficulty: 9,
    subBoards: [
      { id: "sb-1", name: "Court A", r1: 2, c1: 0, r2: 7, c2: 1 },
      { id: "sb-2", name: "Court B", r1: 0, c1: 2, r2: 9, c2: 3 },
      { id: "sb-3", name: "Court C", r1: 1, c1: 4, r2: 8, c2: 5 },
    ],
    neutralBlocks: OPENING_GREEN_BLOCKS,
  },

  // ── Stages 28–30 (previously 18–20): Four Independent Sub-Boards (Different Sizes) ──
  {
    id: "campaign-28",
    campaignNumber: 28,
    name: "Quad Quadrants",
    description: "Four independent sub-boards in a 2×2 layout (5×3, 4×3, 4×3, 5×3). Multi-arena warfare.",
    rows: 10,
    cols: 6,
    botDifficulty: 9,
    subBoards: [
      { id: "sb-1", name: "North-West", r1: 0, c1: 0, r2: 4, c2: 2 },
      { id: "sb-2", name: "North-East", r1: 0, c1: 3, r2: 3, c2: 5 },
      { id: "sb-3", name: "South-West", r1: 6, c1: 0, r2: 9, c2: 2 },
      { id: "sb-4", name: "South-East", r1: 5, c1: 3, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 2, c1: 1, blockType: "movable_green" },
      { r1: 7, c1: 4, blockType: "movable_green" },
    ],
  },
  {
    id: "campaign-29",
    campaignNumber: 29,
    name: "Four Fronts",
    description: "Four asymmetric sub-boards with green sliding blocks in the two larger fronts.",
    rows: 10,
    cols: 6,
    botDifficulty: 9,
    subBoards: [
      { id: "sb-1", name: "Sector Alpha", r1: 0, c1: 0, r2: 3, c2: 1 },
      { id: "sb-2", name: "Sector Beta", r1: 0, c1: 2, r2: 4, c2: 5 },
      { id: "sb-3", name: "Sector Gamma", r1: 5, c1: 0, r2: 9, c2: 3 },
      { id: "sb-4", name: "Sector Delta", r1: 6, c1: 4, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 2, c1: 3, blockType: "movable_green" },
      { r1: 7, c1: 2, blockType: "movable_green" },
    ],
  },
  {
    id: "campaign-30",
    campaignNumber: 30,
    name: "Omega Quad Finale",
    description: "The ultimate four-quadrant battlefield (four 5×3 sub-boards) with neutral core blocks.",
    rows: 10,
    cols: 6,
    botDifficulty: 10,
    subBoards: [
      { id: "sb-1", name: "Quadrant I", r1: 0, c1: 0, r2: 4, c2: 2 },
      { id: "sb-2", name: "Quadrant II", r1: 0, c1: 3, r2: 4, c2: 5 },
      { id: "sb-3", name: "Quadrant III", r1: 5, c1: 0, r2: 9, c2: 2 },
      { id: "sb-4", name: "Quadrant IV", r1: 5, c1: 3, r2: 9, c2: 5 },
    ],
    neutralBlocks: [
      { r1: 2, c1: 1 },
      { r1: 2, c1: 4 },
      { r1: 7, c1: 1 },
      { r1: 7, c1: 4 },
      { r1: 2, c1: 0, blockType: "movable_green" },
      { r1: 7, c1: 5, blockType: "movable_green" },
    ],
  },
];
