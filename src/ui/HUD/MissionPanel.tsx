import { useMissionStore } from "../../state/missionStore";

export function MissionPanel() {
  const { currentMission, completedObjectives } = useMissionStore();

  if (!currentMission) return null;

  return (
    <div
      id="mission-panel"
      className="fixed top-4 right-4 w-72 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="px-4 py-2 border-b border-white/10 flex items-center gap-2">
        <span className="text-yellow-400 text-sm">MISSION</span>
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold text-sm mb-3">
          {currentMission.title}
        </h3>
        <div className="space-y-2">
          {currentMission.objectives.map((obj) => {
            const done = completedObjectives.includes(obj.id);
            return (
              <div key={obj.id} className="flex items-start gap-2">
                <span
                  className={`text-sm mt-0.5 ${
                    done ? "text-green-400" : "text-white/30"
                  }`}
                >
                  {done ? "✓" : "○"}
                </span>
                <p
                  className={`text-sm ${
                    done
                      ? "text-white/40 line-through"
                      : "text-white/80"
                  }`}
                >
                  {obj.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
