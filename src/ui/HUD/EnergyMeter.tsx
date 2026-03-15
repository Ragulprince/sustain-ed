import { useEnergyStore } from "../../state/energyStore";

export function EnergyMeter() {
  const { currentWatts, totalKwh, totalCO2, environmentState } = useEnergyStore();

  const maxWatts = 5000;
  const fillPct = Math.min((Math.abs(currentWatts) / maxWatts) * 100, 100);
  const isGenerating = currentWatts <= 0;

  const barColor = isGenerating
    ? "#22c55e"
    : fillPct < 30
    ? "#22c55e"
    : fillPct < 60
    ? "#f59e0b"
    : "#ef4444";

  return (
    <div
      id="energy-meter"
      className="fixed top-4 left-4 w-64 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="px-4 py-2 border-b border-white/10">
        <p className="text-white/50 text-xs tracking-widest uppercase">
          House Energy
        </p>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <div className="flex justify-between text-xs text-white/70 mb-1">
            <span>{isGenerating ? "Net Generation" : "Current Load"}</span>
            <span className="font-mono" style={{ color: barColor }}>
              {Math.abs(currentWatts).toFixed(0)} W
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${fillPct}%`, backgroundColor: barColor }}
            />
          </div>
        </div>
        <div className="flex justify-between">
          <span className="text-white/60 text-sm">CO2 Released</span>
          <span className="text-orange-300 font-mono text-sm">
            {totalCO2.toFixed(3)} kg
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/60 text-sm">Energy Used</span>
          <span className="text-yellow-300 font-mono text-sm">
            {totalKwh.toFixed(4)} kWh
          </span>
        </div>
        <div
          className="text-center text-xs py-1 rounded-full font-semibold tracking-wider"
          style={{
            background:
              environmentState === "clean"
                ? "rgba(34,197,94,0.2)"
                : environmentState === "severe"
                ? "rgba(239,68,68,0.2)"
                : "rgba(245,158,11,0.2)",
            color:
              environmentState === "clean"
                ? "#86efac"
                : environmentState === "severe"
                ? "#fca5a5"
                : "#fcd34d",
          }}
        >
          {environmentState === "clean" && "CLEAN AIR"}
          {environmentState === "mild" && "MILD POLLUTION"}
          {environmentState === "moderate" && "MODERATE POLLUTION"}
          {environmentState === "severe" && "SEVERE POLLUTION"}
        </div>
      </div>
    </div>
  );
}
