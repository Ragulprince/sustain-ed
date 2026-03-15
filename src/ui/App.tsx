import { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore } from "../state/gameStore";
import { useEnergyStore } from "../state/energyStore";
import { SceneManager } from "../engine/SceneManager";
import { StreetScene } from "../scenes/StreetScene";
import { HouseScene } from "../scenes/HouseScene";
import { EndingScene } from "../scenes/EndingScene";
import { LoadingScreen } from "./Intro/LoadingScreen";
import { IntroOverlay } from "./Intro/IntroOverlay";
import { EnergyMeter } from "./HUD/EnergyMeter";
import { CO2Tracker } from "./HUD/CO2Tracker";
import { MissionPanel } from "./HUD/MissionPanel";
import { DialogueBox } from "./Dialogue/DialogueBox";
import { NotebookPage } from "./Dialogue/NotebookPage";
import {
  INTRO_DIALOGUE,
  STREET_DIALOGUE,
  HOUSE_ENTRY_DIALOGUE,
  BEDROOM_DIALOGUE,
  KITCHEN_DIALOGUE,
  LIVING_ROOM_DIALOGUE,
  ROOFTOP_DIALOGUE,
  FIRST_APPLIANCE_OFF,
  THREE_APPLIANCES_OFF,
  NET_ZERO_DIALOGUE,
} from "../data/dialogue";
import type { DialogueLine } from "../data/dialogue";
import { useMissionStore } from "../state/missionStore";

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const { phase, setPhase, tooltip } = useGameStore();

  const [dialogueLines, setDialogueLines] = useState<DialogueLine[] | null>(null);
  const [learningFact, setLearningFact] = useState<string | null>(null);
  const [showRoomNav, setShowRoomNav] = useState(false);
  const [currentRoomName, setCurrentRoomName] = useState("");

  // Track milestones so we don't repeat dialogues
  const shownDialogues = useRef(new Set<string>());
  const netZeroTriggered = useRef(false);

  useEffect(() => {
    if (canvasRef.current && !sceneManagerRef.current) {
      sceneManagerRef.current = new SceneManager(canvasRef.current);
    }
    return () => { sceneManagerRef.current?.dispose(); sceneManagerRef.current = null; };
  }, []);

  // Watch for appliance milestones during house phase
  useEffect(() => {
    if (phase !== "house") return;
    const unsub = useEnergyStore.subscribe((state) => {
      const originallyOn = [
        "ac_bedroom", "fan_bedroom", "light_bedroom_1", "light_bedroom_2",
        "light_bedroom_3", "fridge_kitchen", "microwave_kitchen",
        "tv_living", "light_living_1", "light_living_2", "heater_living",
      ];
      let offCount = 0;
      for (const id of originallyOn) {
        if (state.applianceStates[id] === false) offCount++;
      }
      if (offCount >= 1 && !shownDialogues.current.has("first_off")) {
        shownDialogues.current.add("first_off");
        setTimeout(() => setDialogueLines(FIRST_APPLIANCE_OFF), 500);
      }
      if (offCount >= 3 && !shownDialogues.current.has("three_off")) {
        shownDialogues.current.add("three_off");
        setTimeout(() => setDialogueLines(THREE_APPLIANCES_OFF), 500);
      }
    });
    return unsub;
  }, [phase]);

  const handleLoadingComplete = useCallback(() => setPhase("intro"), [setPhase]);

  const handleIntroComplete = useCallback(async () => {
    // Transition to street scene, then show narration dialogue over it
    setPhase("street");
    shownDialogues.current.add("intro_narration");

    if (sceneManagerRef.current && canvasRef.current) {
      const streetScene = (await sceneManagerRef.current.loadScene(StreetScene)) as StreetScene;

      setTimeout(() => useMissionStore.getState().completeObjective("obj_look_around"), 8000);
      setTimeout(() => useMissionStore.getState().completeObjective("obj_notice_sky"), 12000);

      streetScene.onEnterHouse = () => {
        useMissionStore.getState().completeObjective("obj_find_house");
        handleEnterHouse();
      };

      // Show narrator intro dialogue first, then street dialogue after
      setDialogueLines(INTRO_DIALOGUE);
    }
  }, [setPhase]);

  const handleDialogueComplete = useCallback(() => {
    const prevDialogue = dialogueLines;
    setDialogueLines(null);
    useGameStore.getState().setDialogueActive(false);

    // If we just finished intro narration, show Kai's street dialogue
    if (prevDialogue === INTRO_DIALOGUE) {
      setTimeout(() => setDialogueLines(STREET_DIALOGUE), 1500);
    }
    // If we just finished net zero dialogue, go to ending
    if (prevDialogue === NET_ZERO_DIALOGUE && !netZeroTriggered.current) {
      netZeroTriggered.current = true;
      handleGoToEnding();
    }
  }, [dialogueLines]);

  const handleEnterHouse = useCallback(async () => {
    setPhase("house");
    setShowRoomNav(true);

    if (sceneManagerRef.current) {
      const houseScene = (await sceneManagerRef.current.loadScene(HouseScene)) as HouseScene;

      houseScene.onLearningFact = (fact: string) => setLearningFact(fact);
      houseScene.onNetZero = () => {
        if (!shownDialogues.current.has("net_zero")) {
          shownDialogues.current.add("net_zero");
          setDialogueLines(NET_ZERO_DIALOGUE);
        }
      };

      // Room-entry dialogue triggers
      houseScene.onRoomEnter = (room: string) => {
        setCurrentRoomName(room);
        const dialogueMap: Record<string, { key: string; lines: DialogueLine[] }> = {
          bedroom: { key: "bedroom_dlg", lines: BEDROOM_DIALOGUE },
          kitchen: { key: "kitchen_dlg", lines: KITCHEN_DIALOGUE },
          living_room: { key: "living_dlg", lines: LIVING_ROOM_DIALOGUE },
          rooftop: { key: "rooftop_dlg", lines: ROOFTOP_DIALOGUE },
        };
        const entry = dialogueMap[room];
        if (entry && !shownDialogues.current.has(entry.key)) {
          shownDialogues.current.add(entry.key);
          // Don't interrupt existing dialogue
          if (!dialogueLines) {
            setTimeout(() => setDialogueLines(entry.lines), 800);
          }
        }
        if (room === "rooftop") {
          useMissionStore.getState().completeObjective("obj_visit_rooftop");
        }
      };

      // Show house entry dialogue
      setTimeout(() => setDialogueLines(HOUSE_ENTRY_DIALOGUE), 500);
    }
  }, [setPhase, dialogueLines]);

  const handleGoToEnding = useCallback(async () => {
    setPhase("ending");
    setShowRoomNav(false);
    if (sceneManagerRef.current) {
      await sceneManagerRef.current.loadScene(EndingScene);
    }
  }, [setPhase]);

  const handleRoomNav = useCallback((room: string) => {
    const keyMap: Record<string, string> = {
      living_room: "1", kitchen: "2", bedroom: "3", rooftop: "4",
    };
    const key = keyMap[room];
    if (key) window.dispatchEvent(new KeyboardEvent("keyup", { key }));
  }, []);

  const isGameActive = phase === "street" || phase === "house" || phase === "ending";
  const roomLabels: Record<string, string> = {
    living_room: "Living Room", kitchen: "Kitchen", bedroom: "Bedroom", rooftop: "Rooftop",
  };

  return (
    <div className="w-full h-full relative">
      <canvas ref={canvasRef} id="game-canvas" className="w-full h-full absolute inset-0" />

      {phase === "loading" && <LoadingScreen onLoaded={handleLoadingComplete} />}
      {phase === "intro" && <IntroOverlay onComplete={handleIntroComplete} />}

      {/* HUD */}
      {isGameActive && phase !== "ending" && (
        <>
          <EnergyMeter />
          <CO2Tracker />
          <MissionPanel />
        </>
      )}

      {/* Current room indicator */}
      {phase === "house" && currentRoomName && (
        <div
          className="fixed top-16 left-1/2 -translate-x-1/2 px-6 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase pointer-events-none"
          style={{
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(8px)",
            color: "rgba(255,255,255,0.5)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {roomLabels[currentRoomName] || currentRoomName}
        </div>
      )}

      {/* Tooltip */}
      {tooltip && isGameActive && (
        <div
          className="fixed top-1/2 left-1/2 -translate-x-1/2 translate-y-16 px-4 py-2 rounded-lg text-sm text-white/80 pointer-events-none"
          style={{
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {tooltip}
        </div>
      )}

      {/* Room Nav */}
      {showRoomNav && phase === "house" && (
        <div
          className="fixed bottom-4 right-4 rounded-2xl overflow-hidden"
          style={{
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="px-4 py-2 border-b border-white/10">
            <p className="text-white/50 text-xs tracking-widest uppercase">Navigate</p>
          </div>
          <div className="p-2 space-y-1">
            {[
              { key: "living_room", label: "Living Room", num: "1", icon: "🛋" },
              { key: "kitchen", label: "Kitchen", num: "2", icon: "🍳" },
              { key: "bedroom", label: "Bedroom", num: "3", icon: "🛏" },
              { key: "rooftop", label: "Rooftop", num: "4", icon: "☀" },
            ].map((r) => (
              <button
                key={r.key}
                onClick={() => handleRoomNav(r.key)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-white/10 transition-colors flex items-center gap-3"
                style={{
                  color: currentRoomName === r.key ? "#86efac" : "rgba(255,255,255,0.6)",
                  background: currentRoomName === r.key ? "rgba(34,197,94,0.1)" : "transparent",
                }}
              >
                <span>{r.icon}</span>
                <span>{r.label}</span>
                <span className="ml-auto text-xs text-white/20 font-mono">{r.num}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {dialogueLines && <DialogueBox lines={dialogueLines} onComplete={handleDialogueComplete} />}

      {learningFact && <NotebookPage fact={learningFact} onClose={() => setLearningFact(null)} />}

      {/* Ending overlay */}
      {phase === "ending" && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center pointer-events-none">
          <h1
            className="text-5xl font-bold text-center mb-4 animate-pulse-glow"
            style={{
              fontFamily: "'Cinzel', serif",
              color: "#86efac",
              textShadow: "0 0 60px rgba(0,255,136,0.5)",
            }}
          >
            NET ZERO ACHIEVED!
          </h1>
          <p className="text-white/60 text-lg tracking-widest mb-2">
            THE LAST GREEN STREET LIVES ON
          </p>
          <p className="text-white/30 text-sm mt-8 tracking-wider">
            Every switch you flip matters. The planet's future is in YOUR hands.
          </p>
        </div>
      )}

      {/* Crosshair */}
      {isGameActive && phase !== "ending" && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
          <div className="w-1.5 h-1.5 bg-white/40 rounded-full ring-1 ring-white/20" />
        </div>
      )}

      {/* Controls */}
      {phase === "street" && !dialogueLines && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 text-white/25 text-xs tracking-widest text-center">
          WASD to move · Mouse to look · E to enter door · Shift to run
        </div>
      )}
      {phase === "house" && !dialogueLines && !learningFact && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 text-white/25 text-xs tracking-widest text-center">
          Click appliances to interact · Press 1-4 or R to navigate rooms
        </div>
      )}
    </div>
  );
}
