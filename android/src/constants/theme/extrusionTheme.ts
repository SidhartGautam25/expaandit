import type { Player } from "../../types/game";

export const PLAYER_1_PRIMARY = "#F5452E";
export const PLAYER_2_PRIMARY = "#F6AE01";

const CREAM = "#E8E4D9";
const BLACK = "#191516";

export const EXTRUSION_THEME = {
  player1: {
    primary: PLAYER_1_PRIMARY,
    territoryBg: "#F3DBD5",
    cellBorder: "#E8BEB5",
    text: "#84281D",
    pillBg: "#F9E4DF",
  },
  player2: {
    primary: PLAYER_2_PRIMARY,
    territoryBg: "#F6ECCF",
    cellBorder: "#EAD69A",
    text: "#6B4700",
    pillBg: "#FBF2D7",
  },
  neutral: {
    bg: CREAM,
  },
  neutralBlock: {
    primary: "#4C81A1",
    border: "transparent",
  },
  wallBlock: {
    primary: BLACK,
    border: "transparent",
  },
  greenBlock: {
    primary: "#34D399",
    border: "#10B981",
    icon: "#065F46",
  },
  board: {
    frameBg: CREAM,
    canvasBg: BLACK,
    tileRadiusRatio: 0.13,
  },
} as const;

export function getPlayerExtrusionTheme(player: Player) {
  return player === 1 ? EXTRUSION_THEME.player1 : EXTRUSION_THEME.player2;
}
