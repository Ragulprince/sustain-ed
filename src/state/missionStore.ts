import { create } from "zustand";

export interface Objective {
  id: string;
  text: string;
}

export interface Mission {
  id: string;
  title: string;
  objectives: Objective[];
}

interface MissionStore {
  currentMission: Mission | null;
  completedObjectives: string[];
  completedMissions: string[];

  setMission: (mission: Mission) => void;
  completeObjective: (id: string) => void;
  completeMission: (id: string) => void;
  reset: () => void;
}

export const useMissionStore = create<MissionStore>((set) => ({
  currentMission: null,
  completedObjectives: [],
  completedMissions: [],

  setMission: (mission) =>
    set({ currentMission: mission, completedObjectives: [] }),

  completeObjective: (id) =>
    set((s) => ({
      completedObjectives: s.completedObjectives.includes(id)
        ? s.completedObjectives
        : [...s.completedObjectives, id],
    })),

  completeMission: (id) =>
    set((s) => ({
      completedMissions: [...s.completedMissions, id],
      currentMission: null,
    })),

  reset: () =>
    set({
      currentMission: null,
      completedObjectives: [],
      completedMissions: [],
    }),
}));
