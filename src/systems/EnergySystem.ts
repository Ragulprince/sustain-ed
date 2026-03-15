import { useEnergyStore } from "../state/energyStore";
import { APPLIANCES } from "../data/appliances";

export class EnergySystem {
  private updateInterval: number = 1000;
  private timer: ReturnType<typeof setInterval> | null = null;

  start(): void {
    // Initialize appliance states from data
    const store = useEnergyStore.getState();
    APPLIANCES.forEach((appliance) => {
      if (store.applianceStates[appliance.id] === undefined) {
        store.setApplianceState(appliance.id, appliance.isOn);
      }
    });

    this.timer = setInterval(() => this.tick(), this.updateInterval);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick(): void {
    const store = useEnergyStore.getState();
    const applianceStates = store.applianceStates;

    let totalWatts = 0;
    APPLIANCES.forEach((appliance) => {
      if (applianceStates[appliance.id]) {
        totalWatts += appliance.wattage;
      }
    });

    const kwhPerSecond = totalWatts / 1000 / 3600;
    const co2PerSecond = kwhPerSecond * 0.233; // kg CO₂ per kWh (India grid)

    store.addEnergy(kwhPerSecond);
    store.addCO2(co2PerSecond);
    store.setCurrentWatts(totalWatts);
    store.updateEnvironmentState(totalWatts);
  }

  toggleAppliance(applianceId: string): void {
    const store = useEnergyStore.getState();
    store.toggleAppliance(applianceId);
  }
}
