import { palette } from "./palette";
import { PLAYER_CAPTURE_COLORS } from "./capture";

/** 3D star / title decoration colors — warm gold & espresso theme */
export const STAR_UI = {
  active: "#FBCB4C",
  activeHighlight: "#FFF2B2",
  shadow: "#BA8253",
  outline: "#2E1B0E",
  inactive: "#E5D3B3",
  inactiveShadow: "#C6905D",
  inactiveOutline: "#9E7853",
} as const;

export const CROWN_UI = {
  outline: "#2E1B0E",
} as const;

/** Home-screen 3D play button */
export const PLAY_BUTTON = palette.playButton;

/** Home-screen circular action buttons */
export const CIRCLE_BUTTON = palette.circleButton;

/** End-game modal banner & accent presets — matched to warm cream/caramel/red/gold theme */
export const MODAL_OUTCOME = {
  botVictory: {
    bannerBg: "#3A2214",
    bannerBorder: "#C6905D",
    bannerText: "#FFF6DC",
    accent: "#C6905D",
    titleColor: "#FBCB4C",
    titleShadow: "#BA8253",
    titleOutline: "#2E1B0E",
  },
  p1Victory: {
    bannerBg: "#F45338",
    bannerBorder: "#D03B20",
    bannerText: "#FFF6DC",
    accent: "#C6905D",
    titleColor: "#F45338",
    titleShadow: "#B92B14",
    titleOutline: "#2E1B0E",
  },
  botDefeat: {
    bannerBg: "#D03B20",
    bannerBorder: "#B92B14",
    bannerText: "#FFF5DD",
    accent: "#C6905D",
    titleColor: "#F45338",
    titleShadow: "#991B1B",
    titleOutline: "#2E1B0E",
  },
  p2Victory: {
    bannerBg: "#FBCB4C",
    bannerBorder: "#D6A327",
    bannerText: "#2E1B0E",
    accent: "#C6905D",
    titleColor: "#FBCB4C",
    titleShadow: "#B07E0A",
    titleOutline: "#2E1B0E",
  },
  draw: {
    bannerBg: "#FFF2D2",
    bannerBorder: "#C6905D",
    bannerText: "#2E1B0E",
    accent: "#C6905D",
    titleColor: "#EAA866",
    titleShadow: "#965222",
    titleOutline: "#2E1B0E",
  },
} as const;

export const MODAL_UI = {
  starActive: "#FBCB4C",
  starInactive: "#E5D3B3",
  vsBadgeBg: "#FFF2D2",
  vsBadgeBorder: "#C6905D",
  vsBadgeText: "#2E1B0E",
  goldButtonBg: "#FBCB4C",
  goldButtonBorder: "#D6A327",
  goldButtonText: "#2E1B0E",
  goldButtonShadow: "#B07E0A",
} as const;

/** Resolve P2 victory title colors when capture color varies */
export function getP2VictoryTitleColors(player2ColorHex: string) {
  const isLight =
    player2ColorHex.toLowerCase() === PLAYER_CAPTURE_COLORS.player1.toLowerCase() ||
    player2ColorHex.toLowerCase() === palette.slate[50].toLowerCase();
  return {
    titleColor: "#FBCB4C",
    titleShadow: isLight ? "#BA8253" : "#B07E0A",
    titleOutline: "#2E1B0E",
  };
}
