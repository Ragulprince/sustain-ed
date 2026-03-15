import { useEnergyStore } from "../../state/energyStore";

export function CO2Tracker() {
  const { totalCO2, currentWatts } = useEnergyStore();

  const co2Rate = (currentWatts / 1000 / 3600) * 0.233;
  const isClean = currentWatts <= 0;

  return (
    <div
      id="co2-tracker"
      className="fixed bottom-4 left-4 w-56 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="px-4 py-2 border-b border-white/10">
        <p className="text-white/50 text-xs tracking-widest uppercase">
          CO2 Impact
        </p>
      </div>
      <div className="p-4 space-y-2">
        <div className="text-center">
          <span
            className="text-3xl font-mono font-bold"
            style={{ color: isClean ? "#86efac" : "#fca5a5" }}
          >
            {totalCO2.toFixed(3)}
          </span>
          <span className="text-white/40 text-sm ml-1">kg</span>
        </div>
        <div className="text-center text-xs text-white/40">
          {isClean
            ? "Net zero emissions!"
            : `+${(co2Rate * 3600).toFixed(4)} kg/hr`}
        </div>
      </div>
    </div>
  );
}
