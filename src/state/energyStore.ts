import { create } from "zustand";

export type EnvironmentState = "clean" | "mild" | "moderate" | "severe";

interface EnergyStore {
  currentWatts: number;
  totalKwh: number;
  totalCO2: number;
  environmentState: EnvironmentState;
  applianceStates: Record<string, boolean>;

  setCurrentWatts: (w: number) => void;
  addEnergy: (kwh: number) => void;
  addCO2: (kg: number) => void;
  toggleAppliance: (id: string) => void;
  setApplianceState: (id: string, isOn: boolean) => void;
  updateEnvironmentState: (watts: number) => void;
  resetEnergy: () => void;
}

export const useEnergyStore = create<EnergyStore>((set) => ({
  currentWatts: 0,
  totalKwh: 0,
  totalCO2: 0,
  environmentState: "mild",
  applianceStates: {},

  setCurrentWatts: (w) => set({ currentWatts: w }),
  addEnergy: (kwh) => set((s) => ({ totalKwh: s.totalKwh + kwh })),
  addCO2: (kg) => set((s) => ({ totalCO2: s.totalCO2 + kg })),

  toggleAppliance: (id) =>
    set((s) => ({
      applianceStates: {
        ...s.applianceStates,
        [id]: !s.applianceStates[id],
      },
    })),

  setApplianceState: (id, isOn) =>
    set((s) => ({
      applianceStates: {
        ...s.applianceStates,
        [id]: isOn,
      },
    })),

  updateEnvironmentState: (watts) => {
    const state: EnvironmentState =
      watts <= 500
        ? "clean"
        : watts <= 1500
        ? "mild"
        : watts <= 3000
        ? "moderate"
        : "severe";
    set({ environmentState: state });
  },

  resetEnergy: () =>
    set({
      currentWatts: 0,
      totalKwh: 0,
      totalCO2: 0,
      environmentState: "clean",
      applianceStates: {},
    }),
}));
