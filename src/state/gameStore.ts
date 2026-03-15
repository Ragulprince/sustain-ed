import { create } from "zustand";

interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export type GamePhase = "loading" | "intro" | "street" | "house" | "ending";

interface GameStore {
  phase: GamePhase;
  playerPosition: PlayerPosition;
  tooltip: string;
  isDialogueActive: boolean;
  isPaused: boolean;

  setPhase: (phase: GamePhase) => void;
  setPlayerPosition: (pos: PlayerPosition) => void;
  setTooltip: (text: string) => void;
  setDialogueActive: (active: boolean) => void;
  setPaused: (paused: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  phase: "loading",
  playerPosition: { x: 0, y: 1.7, z: -10 },
  tooltip: "",
  isDialogueActive: false,
  isPaused: false,

  setPhase: (phase) => set({ phase }),
  setPlayerPosition: (pos) => set({ playerPosition: pos }),
  setTooltip: (text) => set({ tooltip: text }),
  setDialogueActive: (active) => set({ isDialogueActive: active }),
  setPaused: (paused) => set({ isPaused: paused }),
}));
