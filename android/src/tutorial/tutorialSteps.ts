import { CliboExpression } from "./CliboMascot";

export type TutorialStepKind =
  | "spawn_region"
  | "expand_any"
  | "invade_neutral"
  | "freeze_gulp"
  | "full_gulp";

export interface TutorialStep {
  stepNumber: number;
  kind: TutorialStepKind;
  badgeLabel: string;
  title: string;
  prompt: string;
  completedTitle: string;
  completedMessage: string;
  expression: CliboExpression;
  completedExpression: CliboExpression;
}

export const TUTORIAL_STEPS: readonly TutorialStep[] = [
  {
    stepNumber: 1,
    kind: "spawn_region",
    badgeLabel: "YOUR REGION",
    title: "Your Region & Spawning",
    prompt:
      "You are Red (top half). Bot is Yellow (bottom half). You get 1 move per turn — tap any empty tile in your Red region to spawn a Red block!",
    completedTitle: "Block Spawned!",
    completedMessage:
      "Great! Always spawn in your Red region — clicking an empty tile in the Yellow region spawns a block for the Bot instead. Tap NEXT ▶ to learn expanding.",
    expression: "happy",
    completedExpression: "cheering",
  },
  {
    stepNumber: 2,
    kind: "expand_any",
    badgeLabel: "EXPAND",
    title: "How to Expand a Block",
    prompt:
      "Tap your Red block to show arrows (▲ ▼ ◀ ▶) and pick a direction — or swipe it to expand by 1 tile! (You can only expand your own blocks, never Bot's blocks.)",
    completedTitle: "Expanded!",
    completedMessage:
      "Nice! Notice the darker inner border showing your latest move. Note: a block can never stretch to the full width or height of the board.",
    expression: "explaining",
    completedExpression: "cheering",
  },
  {
    stepNumber: 3,
    kind: "invade_neutral",
    badgeLabel: "NEUTRAL ZONE",
    title: "Unlock Cream Neutral Rows",
    prompt:
      "Expand your Red block DOWN (▼) across the midline into Bot's territory! Rows you reach unlock as neutral Cream cells where either player can spawn.",
    completedTitle: "Cream Row Unlocked!",
    completedMessage:
      "Row 5 turned Cream! Both players can now spawn new blocks directly inside that unlocked neutral territory. Tap NEXT ▶ for the Freeze Rule!",
    expression: "explaining",
    completedExpression: "happy",
  },
  {
    stepNumber: 4,
    kind: "freeze_gulp",
    badgeLabel: "GULP & FREEZE",
    title: "Gulp Without Breaking Shape",
    prompt:
      "You can only gulp if the leftover block stays a rectangle! Notice the 1×1 Red block on the left can't bite a single corner. Expand the wide Red block DOWN (▼) to gulp cleanly & FREEZE Yellow!",
    completedTitle: "Sliced & Frozen!",
    completedMessage:
      "Clean rectangle gulp! See the thin white inner border on Yellow? That block is FROZEN — your opponent cannot use or expand it on their next turn!",
    expression: "thinking",
    completedExpression: "cheering",
  },
  {
    stepNumber: 5,
    kind: "full_gulp",
    badgeLabel: "FULL GULP & WIN",
    title: "Complete Gulp & Victory",
    prompt:
      "Cover an entire edge to gulp a block completely! (Blocks at max width or height cannot be gulped.) Expand DOWN (▼) to gulp the frozen Yellow block — most cells wins!",
    completedTitle: "You're Ready to Play!",
    completedMessage:
      "Complete gulp! Fill the board and hold more cells than the Bot to win. Tap START STAGE 1 ▶ whenever you're ready!",
    expression: "cheering",
    completedExpression: "cheering",
  },
];
