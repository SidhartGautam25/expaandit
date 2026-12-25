import { palette } from "./palette";
import { withAlpha } from "./utils";

const ui = palette.world.ui;
const land = palette.world.land;

/**
 * Board-screen scene tokens — Onet-inspired peach/cream UI (not the game grid).
 */
export const GAME_SCENE = {
  backgroundGradient: [ui.screenTop, ui.screen, ui.screenBottom] as const,
  backgroundLocations: [0, 0.45, 1] as const,

  decor: {
    enabled: true,
    hexagonPeach: "#FACAB3",
    hexagonYellow: "#FDE399",
    hexagonSage: "#CBDCD6",
    bushDark: "#7AA647",
    bushMain: "#8FB856",
    bushLight: "#A0C863",
    opacity: 0.65,
  },

  text: {
    title: ui.chocolate,
    label: ui.chocolateSoft,
    primary: ui.chocolate,
    secondary: ui.chocolateSoft,
    muted: withAlpha(ui.chocolateSoft, 0.85),
    value: ui.navy,
    accent: ui.chocolate,
    onAccent: palette.white,
    onSky: ui.navy,
  },

  panel: {
    bg: ui.card,
    border: withAlpha(ui.shadow, 0.18),
    shadow: withAlpha(ui.shadow, 0.22),
    highlight: withAlpha(palette.white, 0.5),
  },

  panels: {
    card: {
      depth: 0,
      radius: 20,
      fill: ui.card,
      border: withAlpha(ui.shadow, 0.12),
      borderWidth: 1,
      shadow: withAlpha(ui.shadow, 0.2),
      shadowOffsetY: 4,
      shadowRadius: 10,
    },
    stat: {
      depth: 0,
      radius: 14,
      fill: ui.cardInner,
      border: withAlpha(ui.shadow, 0.1),
      borderWidth: 1,
      shadow: withAlpha(ui.shadow, 0.08),
      shadowOffsetY: 2,
      shadowRadius: 4,
    },
    banner: {
      depth: 0,
      radius: 16,
      fill: ui.card,
      border: withAlpha(ui.sky, 0.35),
      borderWidth: 1.5,
      shadow: withAlpha(ui.shadow, 0.15),
      shadowOffsetY: 3,
      shadowRadius: 6,
    },
    score: {
      depth: 0,
      radius: 20,
      fill: ui.card,
      border: withAlpha(ui.shadow, 0.12),
      borderWidth: 1,
      shadow: withAlpha(ui.shadow, 0.2),
      shadowOffsetY: 4,
      shadowRadius: 10,
      cardBg: ui.cardInner,
      cardBorder: withAlpha(ui.shadow, 0.12),
      cardActiveRing: withAlpha(ui.sky, 0.2),
      claimedBg: withAlpha(ui.skySoft, 0.45),
      claimedBorder: withAlpha(ui.sky, 0.25),
      claimedText: ui.chocolateSoft,
      versusBg: ui.sky,
      versusBorder: withAlpha(ui.navy, 0.15),
    },
    turn: {
      depth: 0,
      radius: 16,
      fill: ui.card,
      border: withAlpha(ui.peachDeep, 0.35),
      borderWidth: 1.5,
      shadow: withAlpha(ui.shadow, 0.15),
      shadowOffsetY: 3,
      shadowRadius: 6,
    },
    /** @deprecated alias — use stat */
    chip: {
      depth: 0,
      radius: 14,
      fill: ui.cardInner,
      border: withAlpha(ui.shadow, 0.1),
      borderWidth: 1,
      shadow: withAlpha(ui.shadow, 0.08),
      shadowOffsetY: 2,
      shadowRadius: 4,
    },
  },

  controls: {
    bg: "#EAA866",
    border: "#C48248",
    borderBottom: "#965222",
    text: "#4A1E00",
    primaryBg: "#3A2214",
    primaryBorder: "#55331E",
    primaryBorderBottom: "#22120A",
    primaryText: "#FFF6DC",
  },

  board: {
    bg: land.grassLight,
    frame: withAlpha(ui.chocolateSoft, 0.25),
    frameDark: withAlpha(ui.shadow, 0.15),
    frameHighlight: withAlpha(palette.white, 0.4),
    innerBorder: withAlpha(ui.shadow, 0.12),
    shadow: withAlpha(ui.shadow, 0.15),
  },

  chip: {
    bg: ui.cardInner,
    border: withAlpha(ui.shadow, 0.12),
    emptyOpacity: 0.45,
  },

  accent: ui.gold,
  accentSoft: ui.peach,
} as const;

/**
 * Global game UI theme tokens shared across scorecard, controls, modals, tutorial, and stats.
 */
export const GAME_THEME = {
  surface: {
    card: "#FFF6DC",
    cardInner: "#FFF2D2",
    cardBorder: "#C6905D",
    cardBevel: "#BA8253",
    divider: "#E2C9A2",
    overlay: "rgba(30, 18, 10, 0.62)",
  },
  text: {
    primary: "#2E1B0E",
    secondary: "#5C3D2E",
    muted: "#83684D",
    onDark: "#FFF6DC",
    onRed: "#FFF5DD",
    onRedStrong: "#FFFFFF",
    onGold: "#2E1B0E",
    onCaramel: "#4A1E00",
  },
  button: {
    caramel: {
      bg: "#EAA866",
      border: "#C48248",
      bevel: "#965222",
      text: "#4A1E00",
    },
    espresso: {
      bg: "#3A2214",
      border: "#55331E",
      bevel: "#22120A",
      text: "#FFF6DC",
    },
    gold: {
      bg: "#FBCB4C",
      border: "#D6A327",
      bevel: "#B07E0A",
      text: "#2E1B0E",
    },
    red: {
      bg: "#F45338",
      border: "#D03B20",
      bevel: "#B92B14",
      text: "#FFF6DC",
    },
    biscuit: {
      bg: "#FFF2D2",
      border: "#C6905D",
      bevel: "#BA8253",
      text: "#2E1B0E",
    },
  },
  badge: {
    winBg: "#DCFCE7",
    winBorder: "#4ADE80",
    winBevel: "#16A34A",
    winText: "#15803D",
    lossBg: "#F45338",
    lossBorder: "#D03B20",
    lossText: "#FFF5DD",
    drawBg: "#FFF2D2",
    drawBorder: "#C6905D",
    drawText: "#5C3D2E",
    tagBg: "#3A2214",
    tagBorder: "#C6905D",
    tagText: "#FFF6DC",
  },
  player1: {
    bg: "#F45338",
    softBg: "#F2CECA",
    border: "#D03B20",
    bevel: "#B92B14",
    text: "#FFFFFF",
    label: "#FFF5DD",
  },
  player2: {
    bg: "#FBCB4C",
    softBg: "#F5DB9C",
    border: "#D6A327",
    bevel: "#B07E0A",
    text: "#2E1B0E",
    label: "#2E1B0E",
  },
} as const;

export type GamePanelVariant = keyof typeof GAME_SCENE.panels;
