import { useEnergyStore } from "../state/energyStore";
import { useMissionStore } from "../state/missionStore";
import { MISSIONS } from "../data/missions";

export class MissionSystem {
  private checkInterval: ReturnType<typeof setInterval> | null = null;

  start(): void {
    // Start with the first mission
    const missionStore = useMissionStore.getState();
    if (!missionStore.currentMission) {
      missionStore.setMission(MISSIONS[0]);
    }

    this.checkInterval = setInterval(() => this.checkObjectives(), 1000);
  }

  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private checkObjectives(): void {
    const missionStore = useMissionStore.getState();
    const energyStore = useEnergyStore.getState();
    const mission = missionStore.currentMission;
    if (!mission) return;

    switch (mission.id) {
      case "mission_investigate":
        this.checkInvestigateMission(missionStore, energyStore);
        break;
      case "mission_diagnose":
        this.checkDiagnoseMission(missionStore, energyStore);
        break;
      case "mission_netzero":
        this.checkNetZeroMission(missionStore, energyStore);
        break;
    }

    // Check if all objectives are complete
    if (mission.objectives.every((o) =>
      missionStore.completedObjectives.includes(o.id)
    )) {
      this.advanceMission(mission.id);
    }
  }

  private checkInvestigateMission(
    missionStore: ReturnType<typeof useMissionStore.getState>,
    _energyStore: ReturnType<typeof useEnergyStore.getState>
  ): void {
    // These are auto-completed by game events (entering house, etc.)
    // The street scene will auto-complete obj_look_around and obj_notice_sky
    // after a short delay
  }

  private checkDiagnoseMission(
    missionStore: ReturnType<typeof useMissionStore.getState>,
    energyStore: ReturnType<typeof useEnergyStore.getState>
  ): void {
    let offCount = 0;
    const states = energyStore.applianceStates;
    // Count appliances that are off but were originally on
    const originallyOn = [
      "ac_bedroom", "fan_bedroom", "light_bedroom_1", "light_bedroom_2",
      "light_bedroom_3", "fridge_kitchen", "microwave_kitchen",
      "tv_living", "light_living_1", "light_living_2", "heater_living"
    ];
    for (const id of originallyOn) {
      if (states[id] === false) offCount++;
    }

    if (offCount >= 1) {
      missionStore.completeObjective("obj_find_waste");
    }
    if (offCount >= 3) {
      missionStore.completeObjective("obj_turn_off_3");
    }
    if (energyStore.currentWatts < 3000) {
      missionStore.completeObjective("obj_check_meter");
    }
  }

  private checkNetZeroMission(
    missionStore: ReturnType<typeof useMissionStore.getState>,
    energyStore: ReturnType<typeof useEnergyStore.getState>
  ): void {
    const states = energyStore.applianceStates;
    const solarInstalled = [
      "solar_panel_1", "solar_panel_2", "solar_panel_3", "solar_panel_4"
    ].filter((id) => states[id] === true).length;

    if (solarInstalled >= 1) {
      missionStore.completeObjective("obj_install_solar");
    }
    if (energyStore.currentWatts <= 0) {
      missionStore.completeObjective("obj_reduce_consumption");
      missionStore.completeObjective("obj_achieve_netzero");
    }
  }

  private advanceMission(completedId: string): void {
    const missionStore = useMissionStore.getState();
    missionStore.completeMission(completedId);

    const currentIndex = MISSIONS.findIndex((m) => m.id === completedId);
    if (currentIndex < MISSIONS.length - 1) {
      missionStore.setMission(MISSIONS[currentIndex + 1]);
    }
  }

  completeObjective(objectiveId: string): void {
    useMissionStore.getState().completeObjective(objectiveId);
  }
}
