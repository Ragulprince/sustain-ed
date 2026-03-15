import { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore, GamePhase } from "../state/gameStore";
import { SceneManager } from "../engine/SceneManager";
import { IntroScene } from "../scenes/IntroScene";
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
  STREET_DIALOGUE,
  HOUSE_ENTRY_DIALOGUE,
  ROOFTOP_DIALOGUE,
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

  // Initialize scene manager once canvas is available
  useEffect(() => {
    if (canvasRef.current && !sceneManagerRef.current) {
      sceneManagerRef.current = new SceneManager(canvasRef.current);
    }
    return () => {
      sceneManagerRef.current?.dispose();
      sceneManagerRef.current = null;
    };
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setPhase("intro");
  }, [setPhase]);

  const handleIntroComplete = useCallback(async () => {
    setPhase("street");
    if (sceneManagerRef.current && canvasRef.current) {
      const streetScene = (await sceneManagerRef.current.loadScene(
        StreetScene
      )) as StreetScene;

      // Auto-complete investigation objectives after delay
      setTimeout(() => {
        useMissionStore.getState().completeObjective("obj_look_around");
      }, 3000);
      setTimeout(() => {
        useMissionStore.getState().completeObjective("obj_notice_sky");
      }, 6000);

      streetScene.onEnterHouse = () => {
        useMissionStore.getState().completeObjective("obj_find_house");
        handleEnterHouse();
      };

      // Show street dialogue
      setDialogueLines(STREET_DIALOGUE);
    }
  }, [setPhase]);

  const handleEnterHouse = useCallback(async () => {
    setPhase("house");
    setShowRoomNav(true);

    if (sceneManagerRef.current) {
      const houseScene = (await sceneManagerRef.current.loadScene(
        HouseScene
      )) as HouseScene;

      houseScene.onLearningFact = (fact: string) => {
        setLearningFact(fact);
      };

      houseScene.onNetZero = () => {
        handleNetZero();
      };

      // Show house entry dialogue
      setDialogueLines(HOUSE_ENTRY_DIALOGUE);

      // Complete visit rooftop after some time
      setTimeout(() => {
        useMissionStore.getState().completeObjective("obj_visit_rooftop");
      }, 30000);
    }
  }, [setPhase]);

  const handleNetZero = useCallback(async () => {
    setDialogueLines(NET_ZERO_DIALOGUE);
  }, []);

  const handleDialogueComplete = useCallback(() => {
    setDialogueLines(null);
    useGameStore.getState().setDialogueActive(false);
  }, []);

  const handleGoToEnding = useCallback(async () => {
    setPhase("ending");
    setShowRoomNav(false);
    if (sceneManagerRef.current) {
      await sceneManagerRef.current.loadScene(EndingScene);
      setDialogueLines(NET_ZERO_DIALOGUE);
    }
  }, [setPhase]);

  const handleRoomNav = useCallback(
    (room: string) => {
      const scene = sceneManagerRef.current?.getCurrentScene();
      if (scene) {
        // Find the HouseScene instance and teleport
        const houseScenes = scene.meshes.filter(
          (m) => m.name === "floor"
        );
        if (houseScenes.length > 0) {
          // Dispatch a key event to trigger room navigation
          const keyMap: Record<string, string> = {
            living_room: "1",
            kitchen: "2",
            bedroom: "3",
            rooftop: "4",
          };
          const key = keyMap[room];
          if (key) {
            window.dispatchEvent(
              new KeyboardEvent("keyup", { key })
            );
          }
        }
      }
    },
    []
  );

  const isGameActive = phase === "street" || phase === "house" || phase === "ending";

  return (
    <div className="w-full h-full relative">
      {/* Babylon.js Canvas */}
      <canvas
        ref={canvasRef}
        id="game-canvas"
        className="w-full h-full absolute inset-0"
      />

      {/* Loading Screen */}
      {phase === "loading" && (
        <LoadingScreen onLoaded={handleLoadingComplete} />
      )}

      {/* Intro Cinematic */}
      {phase === "intro" && <IntroOverlay onComplete={handleIntroComplete} />}

      {/* HUD Overlays — visible during gameplay */}
      {isGameActive && phase !== "ending" && (
        <>
          <EnergyMeter />
          <CO2Tracker />
          <MissionPanel />
        </>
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

      {/* Room Navigation — HouseScene only */}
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
            <p className="text-white/50 text-xs tracking-widest uppercase">
              Rooms
            </p>
          </div>
          <div className="p-2 space-y-1">
            {[
              { key: "living_room", label: "Living Room", num: "1" },
              { key: "kitchen", label: "Kitchen", num: "2" },
              { key: "bedroom", label: "Bedroom", num: "3" },
              { key: "rooftop", label: "Rooftop", num: "4" },
            ].map((r) => (
              <button
                key={r.key}
                onClick={() => handleRoomNav(r.key)}
                className="w-full text-left px-3 py-1.5 rounded-lg text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="text-xs text-white/30 font-mono">
                  {r.num}
                </span>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dialogue Box */}
      {dialogueLines && (
        <DialogueBox
          lines={dialogueLines}
          onComplete={handleDialogueComplete}
        />
      )}

      {/* Learning Fact Notebook */}
      {learningFact && (
        <NotebookPage
          fact={learningFact}
          onClose={() => setLearningFact(null)}
        />
      )}

      {/* Ending overlay */}
      {phase === "ending" && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center pointer-events-none">
          <h1
            className="text-5xl font-bold text-center mb-4"
            style={{
              fontFamily: "'Cinzel', serif",
              color: "#86efac",
              textShadow: "0 0 40px rgba(0,255,136,0.4)",
            }}
          >
            NET ZERO ACHIEVED!
          </h1>
          <p className="text-white/60 text-lg tracking-widest">
            THE LAST GREEN STREET LIVES ON
          </p>
        </div>
      )}

      {/* Crosshair */}
      {isGameActive && phase !== "ending" && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
          <div className="w-1 h-1 bg-white/50 rounded-full" />
        </div>
      )}

      {/* Controls hint */}
      {phase === "street" && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 text-white/30 text-xs tracking-widest">
          WASD to move · Mouse to look · E to enter door · Shift to run
        </div>
      )}
      {phase === "house" && !dialogueLines && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 text-white/30 text-xs tracking-widest">
          Click appliances to interact · Press 1-4 or R for rooms
        </div>
      )}
    </div>
  );
}
