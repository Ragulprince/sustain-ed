# 🌿 SUSTAIN-ED: "The Last Green Street"
### Complete Implementation Guide — React + Babylon.js

> *A story-driven sustainability learning game for school children*

---

## Table of Contents

1. [Project Vision](#1-project-vision)
2. [Tech Stack](#2-tech-stack)
3. [Project Scaffold](#3-project-scaffold)
4. [Scene Architecture](#4-scene-architecture)
5. [Story & Level Design](#5-story--level-design)
6. [Core Systems Implementation](#6-core-systems-implementation)
7. [Visual & Environment Effects](#7-visual--environment-effects)
8. [React UI Layer](#8-react-ui-layer)
9. [State Management](#9-state-management)
10. [Asset Pipeline](#10-asset-pipeline)
11. [Audio Design](#11-audio-design)
12. [Deployment](#12-deployment)
13. [Development Roadmap](#13-development-roadmap)

---

## 1. Project Vision

### The Core Loop

```
Player Action  →  Energy Simulation  →  World Reacts  →  Learning Moment
     ↑                                                          ↓
     └──────────────── Next Challenge ←──────────────────────────
```

### What Makes This Different

| Typical Hackathon Project | SUSTAIN-ED |
|---------------------------|------------|
| Dashboard with charts | Walkable 3D neighborhood |
| Static data | Live cause-and-effect simulation |
| Numbers on screen | Sky changes color in real time |
| One-time experience | Story that pulls you forward |
| Adults understand it | 10-year-olds understand it |

### The Emotional Journey

```
Act 1 — DISCOVERY     →   Act 2 — CRISIS     →   Act 3 — HOPE
"Something's wrong"       "It's everywhere"       "We can fix this"
Yellow sky, dying tree    Whole street affected    Green returns
```

---

## 2. Tech Stack

### Core Dependencies

```bash
# Initialize project
npm create vite@latest sustain-ed -- --template react-ts
cd sustain-ed

# Game engine
npm install @babylonjs/core @babylonjs/loaders @babylonjs/materials @babylonjs/gui

# State management
npm install zustand

# UI styling
npm install tailwindcss @tailwindcss/vite

# Audio
npm install howler @types/howler

# Utilities
npm install gsap         # cinematic animations and cutscenes
npm install nanoid       # unique IDs for game objects
```

### Version Targets

| Package | Version | Purpose |
|---------|---------|---------|
| `@babylonjs/core` | ^7.x | Rendering, physics, input |
| `@babylonjs/loaders` | ^7.x | GLTF/GLB asset loading |
| `react` | ^18.x | UI layer |
| `zustand` | ^4.x | Game state bridge |
| `gsap` | ^3.x | Cutscene animations |
| `howler` | ^2.x | Spatial audio |
| `tailwindcss` | ^4.x | HUD styling |

---

## 3. Project Scaffold

### Full Directory Structure

```
sustain-ed/
│
├── public/
│   └── assets/
│       ├── models/              # GLTF/GLB 3D assets
│       │   ├── environment/
│       │   │   ├── house.glb
│       │   │   ├── street.glb
│       │   │   ├── tree.glb
│       │   │   └── solar_panel.glb
│       │   ├── appliances/
│       │   │   ├── light_bulb.glb
│       │   │   ├── fan.glb
│       │   │   ├── ac_unit.glb
│       │   │   └── refrigerator.glb
│       │   └── characters/
│       │       └── kai.glb
│       ├── textures/
│       │   ├── sky_clean.jpg
│       │   ├── sky_polluted.jpg
│       │   └── ground.jpg
│       └── audio/
│           ├── ambient_birds.mp3
│           ├── ambient_city.mp3
│           ├── appliance_on.mp3
│           ├── appliance_off.mp3
│           └── theme.mp3
│
├── src/
│   ├── engine/                  # Babylon.js core
│   │   ├── SceneManager.ts      # Scene lifecycle
│   │   ├── CameraController.ts  # Player camera
│   │   ├── InputHandler.ts      # Keyboard/mouse
│   │   └── PhysicsSetup.ts      # Havok physics
│   │
│   ├── systems/                 # Game logic
│   │   ├── PlayerSystem.ts      # Movement, collision
│   │   ├── InteractionSystem.ts # Raycasting, object clicks
│   │   ├── EnergySystem.ts      # kWh, CO₂ simulation
│   │   ├── MissionSystem.ts     # Objectives, story flow
│   │   ├── EnvironmentSystem.ts # Sky, particles, visuals
│   │   └── CutsceneSystem.ts    # Intro/outro sequences
│   │
│   ├── scenes/                  # Individual game scenes
│   │   ├── IntroScene.ts        # Flashback / story intro
│   │   ├── StreetScene.ts       # Neighborhood exterior
│   │   ├── HouseScene.ts        # Interior with appliances
│   │   └── EndingScene.ts       # Net-zero celebration
│   │
│   ├── state/                   # Zustand stores
│   │   ├── gameStore.ts         # Global game state
│   │   ├── energyStore.ts       # Energy simulation state
│   │   └── missionStore.ts      # Mission progress
│   │
│   ├── ui/                      # React components
│   │   ├── HUD/
│   │   │   ├── EnergyMeter.tsx
│   │   │   ├── CO2Tracker.tsx
│   │   │   └── MissionPanel.tsx
│   │   ├── Dialogue/
│   │   │   ├── DialogueBox.tsx
│   │   │   └── NotebookPage.tsx
│   │   ├── Intro/
│   │   │   ├── IntroOverlay.tsx
│   │   │   └── LoadingScreen.tsx
│   │   └── App.tsx
│   │
│   ├── data/                    # Game content (no code)
│   │   ├── appliances.ts        # Appliance definitions
│   │   ├── missions.ts          # Mission data
│   │   └── dialogue.ts          # All NPC dialogue
│   │
│   └── main.tsx                 # Entry point
│
├── index.html
├── vite.config.ts
└── tsconfig.json
```

---

## 4. Scene Architecture

### How Babylon.js and React Connect

```
┌─────────────────────────────────────────────────────┐
│                   Browser Window                    │
│                                                     │
│  ┌──────────────────────┐  ┌─────────────────────┐  │
│  │   Babylon.js Canvas  │  │   React UI Layer    │  │
│  │                      │  │                     │  │
│  │  3D World renders    │  │  EnergyMeter        │  │
│  │  Player moves        │  │  MissionPanel       │  │
│  │  Objects light up    │  │  DialogueBox        │  │
│  │  Sky changes color   │  │  CO2 Tracker        │  │
│  │                      │  │                     │  │
│  └──────────┬───────────┘  └──────────┬──────────┘  │
│             │                         │             │
│             └──────────┬──────────────┘             │
│                        │                            │
│              ┌─────────▼──────────┐                 │
│              │   Zustand Store    │                 │
│              │  (shared state)    │                 │
│              └────────────────────┘                 │
└─────────────────────────────────────────────────────┘
```

### SceneManager.ts

```typescript
import * as BABYLON from "@babylonjs/core";

export class SceneManager {
  private engine: BABYLON.Engine;
  private currentScene: BABYLON.Scene | null = null;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
    });

    // Resize handler
    window.addEventListener("resize", () => {
      this.engine.resize();
    });
  }

  async loadScene(
    SceneClass: new (engine: BABYLON.Engine) => BaseScene
  ): Promise<void> {
    if (this.currentScene) {
      this.currentScene.dispose();
    }
    const scene = new SceneClass(this.engine);
    await scene.initialize();
    this.currentScene = scene.babylonScene;

    this.engine.runRenderLoop(() => {
      this.currentScene?.render();
    });
  }

  dispose(): void {
    this.engine.dispose();
  }
}
```

### Base Scene Pattern

```typescript
// src/engine/BaseScene.ts
import * as BABYLON from "@babylonjs/core";

export abstract class BaseScene {
  public babylonScene: BABYLON.Scene;
  protected engine: BABYLON.Engine;

  constructor(engine: BABYLON.Engine) {
    this.engine = engine;
    this.babylonScene = new BABYLON.Scene(engine);
  }

  abstract initialize(): Promise<void>;
  abstract dispose(): void;
}
```

---

## 5. Story & Level Design

### Act 1 — The Intro Flashback

**Duration:** 45–60 seconds  
**Type:** Cinematic (non-interactive)  
**Purpose:** Establish the world, create emotional connection

```
FADE IN — black screen

Text appears: "Millbrook — Five Years Ago"

A beautiful green street fades in.
Children are playing. Birds are singing.
The sky is deep blue.

CUT TO — same street, present day.
Grey sky. Wilted trees. Empty streets.

TEXT: "The Last Green Street needs you."

FADE TO — Kai arriving on a bicycle.
```

**Implementation hint:** Use GSAP to animate DOM overlays over the Babylon canvas. No 3D required for the intro — pure CSS cinematic effect with scene snapshots.

---

### Act 2 — The Neighborhood

**Scene:** `StreetScene.ts`  
**Player can:** Walk, look around, approach houses  
**Mission:** Investigate the house at the end of the street

#### Street Layout (Top-Down)

```
[PARK — dying tree]   [House 1]   [House 2]
                          |
[Community Center]  ← [Main Road] →  [House 3]
                          |
                      [KAI'S HOUSE]  ← Player starts here
```

#### Environmental State Machine

```typescript
type EnvState = "clean" | "mild" | "moderate" | "severe";

const ENV_VISUALS: Record<EnvState, EnvironmentConfig> = {
  clean: {
    skyColor: "#87CEEB",       // clear blue
    fogDensity: 0.001,
    particleCount: 0,
    ambientLight: 1.0,
    treeSway: "gentle",
  },
  mild: {
    skyColor: "#B8C5A0",       // pale yellowish
    fogDensity: 0.005,
    particleCount: 20,
    ambientLight: 0.85,
    treeSway: "still",
  },
  moderate: {
    skyColor: "#C8A050",       // orange-yellow
    fogDensity: 0.015,
    particleCount: 80,
    ambientLight: 0.65,
    treeSway: "still",
  },
  severe: {
    skyColor: "#6B5B3E",       // dark brown
    fogDensity: 0.04,
    particleCount: 200,
    ambientLight: 0.4,
    treeSway: "none",
  },
};
```

---

### Act 3 — Inside the House

**Scene:** `HouseScene.ts`  
**Type:** Fully interactive  
**Goal:** Diagnose and fix energy waste

#### Room Layout

```
┌──────────────────────────────────────┐
│          BEDROOM                     │
│    [Light ×3]  [AC]  [Fan]           │
├──────────────┬───────────────────────┤
│   KITCHEN    │    LIVING ROOM        │
│  [Fridge]    │  [TV] [Light ×2]      │
│  [Microwave] │  [Heater]             │
├──────────────┴───────────────────────┤
│              ROOFTOP                 │
│    [Solar Panel Slot ×4]             │
└──────────────────────────────────────┘
```

#### Appliance Data Schema

```typescript
// src/data/appliances.ts
export interface Appliance {
  id: string;
  name: string;
  room: "bedroom" | "kitchen" | "living_room" | "rooftop";
  wattage: number;              // watts when ON
  isOn: boolean;
  isInteractable: boolean;
  meshName: string;             // matches GLTF node name
  tooltipText: string;          // shown on hover
  learningFact: string;         // shown after interaction
}

export const APPLIANCES: Appliance[] = [
  {
    id: "ac_bedroom",
    name: "Air Conditioner",
    room: "bedroom",
    wattage: 1500,
    isOn: true,                 // starts ON — problem state
    isInteractable: true,
    meshName: "AC_Unit",
    tooltipText: "Air Conditioner — Click to interact",
    learningFact:
      "Air conditioners are one of the biggest energy users in a home. " +
      "Setting the temperature just 2°C higher saves 10% energy.",
  },
  {
    id: "fridge_kitchen",
    name: "Refrigerator",
    room: "kitchen",
    wattage: 150,
    isOn: true,
    isInteractable: true,
    meshName: "Fridge",
    tooltipText: "Refrigerator — The door is open!",
    learningFact:
      "Leaving the fridge door open wastes energy equivalent to lighting " +
      "a room for an hour. Always close it promptly!",
  },
  {
    id: "solar_panel_1",
    name: "Solar Panel",
    room: "rooftop",
    wattage: -400,              // negative = generation
    isOn: false,
    isInteractable: true,
    meshName: "SolarPanel_01",
    tooltipText: "Empty roof space — Install a solar panel?",
    learningFact:
      "One solar panel generates enough electricity in a day to power " +
      "a TV for 10 hours. The sun is free energy!",
  },
  // ... more appliances
];
```

---

### Act 4 — Net Zero Challenge

**Type:** Active puzzle  
**Win condition:** `totalGeneration >= totalConsumption`

```
╔══════════════════════════════════╗
║     NET ZERO CHALLENGE           ║
╠══════════════════════════════════╣
║  🔴 Consuming:  2,400 W          ║
║  🟢 Generating:   800 W          ║
║  ⚡ Balance:   -1,600 W          ║
║                                  ║
║  [=========----------]  33%      ║
║                                  ║
║  Turn off 2 more appliances      ║
║  OR install 4 solar panels       ║
╚══════════════════════════════════╝
```

---

## 6. Core Systems Implementation

### Energy System

```typescript
// src/systems/EnergySystem.ts
import { useEnergyStore } from "../state/energyStore";
import { APPLIANCES } from "../data/appliances";

export class EnergySystem {
  private updateInterval: number = 1000; // update every second
  private timer: ReturnType<typeof setInterval> | null = null;

  start(): void {
    this.timer = setInterval(() => this.tick(), this.updateInterval);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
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
    const co2PerSecond = kwhPerSecond * 0.233; // kg CO₂ per kWh (India grid average)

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
```

### Interaction System (Raycasting)

```typescript
// src/systems/InteractionSystem.ts
import * as BABYLON from "@babylonjs/core";
import { EnergySystem } from "./EnergySystem";

export class InteractionSystem {
  private scene: BABYLON.Scene;
  private energySystem: EnergySystem;
  private highlightLayer: BABYLON.HighlightLayer;

  constructor(scene: BABYLON.Scene, energySystem: EnergySystem) {
    this.scene = scene;
    this.energySystem = energySystem;
    this.highlightLayer = new BABYLON.HighlightLayer("highlight", scene);
    this.setupPointerEvents();
  }

  private setupPointerEvents(): void {
    this.scene.onPointerObservable.add((pointerInfo) => {
      switch (pointerInfo.type) {
        case BABYLON.PointerEventTypes.POINTERDOWN:
          this.handleClick(pointerInfo);
          break;
        case BABYLON.PointerEventTypes.POINTERMOVE:
          this.handleHover(pointerInfo);
          break;
      }
    });
  }

  private handleClick(info: BABYLON.PointerInfo): void {
    const pickResult = this.scene.pick(
      this.scene.pointerX,
      this.scene.pointerY
    );

    if (pickResult?.hit && pickResult.pickedMesh) {
      const meshName = pickResult.pickedMesh.name;
      const appliance = this.findApplianceByMesh(meshName);

      if (appliance && this.isPlayerNearby(pickResult.pickedMesh)) {
        this.energySystem.toggleAppliance(appliance.id);
        this.playInteractionEffect(pickResult.pickedMesh);
        this.showLearningFact(appliance.learningFact);
      }
    }
  }

  private handleHover(info: BABYLON.PointerInfo): void {
    const pickResult = this.scene.pick(
      this.scene.pointerX,
      this.scene.pointerY
    );

    this.highlightLayer.removeAllMeshes();

    if (pickResult?.hit && pickResult.pickedMesh) {
      const appliance = this.findApplianceByMesh(
        pickResult.pickedMesh.name
      );
      if (appliance) {
        this.highlightLayer.addMesh(
          pickResult.pickedMesh as BABYLON.Mesh,
          BABYLON.Color3.Yellow()
        );
        // Update tooltip in React UI via store
        useUIStore.getState().setTooltip(appliance.tooltipText);
      }
    }
  }

  private isPlayerNearby(mesh: BABYLON.AbstractMesh): boolean {
    const playerPos = useGameStore.getState().playerPosition;
    const dist = BABYLON.Vector3.Distance(
      new BABYLON.Vector3(playerPos.x, playerPos.y, playerPos.z),
      mesh.position
    );
    return dist < 3; // within 3 units
  }

  private playInteractionEffect(mesh: BABYLON.AbstractMesh): void {
    // Quick scale pulse
    const anim = new BABYLON.Animation(
      "pulse",
      "scaling",
      30,
      BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
    );
    anim.setKeys([
      { frame: 0, value: mesh.scaling.clone() },
      { frame: 5, value: mesh.scaling.scale(1.15) },
      { frame: 10, value: mesh.scaling.clone() },
    ]);
    mesh.animations = [anim];
    this.scene.beginAnimation(mesh, 0, 10);
  }
}
```

### Environment System

```typescript
// src/systems/EnvironmentSystem.ts
import * as BABYLON from "@babylonjs/core";

export class EnvironmentSystem {
  private scene: BABYLON.Scene;
  private skybox: BABYLON.Mesh;
  private particleSystem: BABYLON.ParticleSystem;

  constructor(scene: BABYLON.Scene) {
    this.scene = scene;
    this.skybox = this.createSkybox();
    this.particleSystem = this.createPollutionParticles();
  }

  updateForWattage(watts: number): void {
    const normalized = Math.min(watts / 5000, 1); // 0 to 1

    // Sky color transition: blue → yellow → grey
    const cleanColor = new BABYLON.Color3(0.53, 0.81, 0.92);   // #87CEEB
    const pollutedColor = new BABYLON.Color3(0.42, 0.36, 0.25); // #6B5B3E
    const skyColor = BABYLON.Color3.Lerp(cleanColor, pollutedColor, normalized);

    this.scene.clearColor = new BABYLON.Color4(
      skyColor.r, skyColor.g, skyColor.b, 1
    );

    // Fog
    this.scene.fogDensity = 0.001 + normalized * 0.04;
    this.scene.fogColor = skyColor;

    // Pollution particles
    this.particleSystem.emitRate = Math.floor(normalized * 200);

    // Ambient light dimming
    const light = this.scene.getLightByName("sun") as BABYLON.HemisphericLight;
    if (light) {
      light.intensity = 1.0 - normalized * 0.6;
    }
  }

  private createSkybox(): BABYLON.Mesh {
    const skybox = BABYLON.MeshBuilder.CreateBox(
      "skyBox",
      { size: 1000 },
      this.scene
    );
    const skyboxMaterial = new BABYLON.StandardMaterial("skyBox", this.scene);
    skyboxMaterial.backFaceCulling = false;
    skyboxMaterial.reflectionTexture = new BABYLON.CubeTexture(
      "/assets/textures/sky/skybox",
      this.scene
    );
    skyboxMaterial.reflectionTexture.coordinatesMode =
      BABYLON.Texture.SKYBOX_MODE;
    skyboxMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
    skyboxMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
    skybox.material = skyboxMaterial;
    return skybox;
  }

  private createPollutionParticles(): BABYLON.ParticleSystem {
    const ps = new BABYLON.ParticleSystem("pollution", 2000, this.scene);
    ps.particleTexture = new BABYLON.Texture(
      "/assets/textures/smoke.png",
      this.scene
    );
    ps.emitter = new BABYLON.Vector3(0, 20, 0);
    ps.minSize = 0.5;
    ps.maxSize = 2.0;
    ps.minLifeTime = 5;
    ps.maxLifeTime = 10;
    ps.color1 = new BABYLON.Color4(0.5, 0.5, 0.5, 0.3);
    ps.color2 = new BABYLON.Color4(0.3, 0.3, 0.3, 0.0);
    ps.direction1 = new BABYLON.Vector3(-2, 1, -2);
    ps.direction2 = new BABYLON.Vector3(2, 2, 2);
    ps.emitRate = 0; // starts silent
    ps.start();
    return ps;
  }
}
```

### Player Movement System

```typescript
// src/systems/PlayerSystem.ts
import * as BABYLON from "@babylonjs/core";
import { useGameStore } from "../state/gameStore";

export class PlayerSystem {
  private camera: BABYLON.UniversalCamera;
  private scene: BABYLON.Scene;
  private speed: number = 0.12;
  private runMultiplier: number = 2.0;

  constructor(scene: BABYLON.Scene, canvas: HTMLCanvasElement) {
    this.scene = scene;

    // First-person camera
    this.camera = new BABYLON.UniversalCamera(
      "player",
      new BABYLON.Vector3(0, 1.7, -10), // eye height 1.7m
      scene
    );
    this.camera.setTarget(new BABYLON.Vector3(0, 1.7, 0));
    this.camera.attachControl(canvas, true);

    // WASD bindings
    this.camera.keysUp = [87];    // W
    this.camera.keysDown = [83];  // S
    this.camera.keysLeft = [65];  // A
    this.camera.keysRight = [68]; // D
    this.camera.speed = this.speed;
    this.camera.minZ = 0.1;

    // Shift to run
    scene.actionManager = new BABYLON.ActionManager(scene);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Shift") this.camera.speed = this.speed * this.runMultiplier;
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "Shift") this.camera.speed = this.speed;
    });

    // Sync position to store every frame
    scene.registerAfterRender(() => {
      useGameStore.getState().setPlayerPosition({
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
      });
    });
  }
}
```

---

## 7. Visual & Environment Effects

### Cinematic Intro — CSS + GSAP

The intro runs entirely in the React layer as a full-screen overlay before Babylon loads.

```tsx
// src/ui/Intro/IntroOverlay.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function IntroOverlay({ onComplete }: { onComplete: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ onComplete });

    tl
      // Black screen
      .set(overlayRef.current, { opacity: 1, backgroundColor: "#000" })

      // Title card
      .to(".intro-text-year", { opacity: 1, y: 0, duration: 1.5, delay: 0.5 })
      .to(".intro-text-year", { opacity: 0, duration: 1, delay: 1.5 })

      // Green street image fades in
      .to(".intro-bg-green", { opacity: 1, duration: 2 })
      .to(".intro-bg-green", { opacity: 0, duration: 1.5, delay: 2 })

      // Grey street image
      .to(".intro-bg-grey", { opacity: 1, duration: 2 })

      // Main title
      .to(".intro-title", { opacity: 1, y: 0, duration: 1.5 })
      .to(".intro-subtitle", { opacity: 1, duration: 1, delay: 0.5 })

      // Press any key prompt
      .to(".intro-press", {
        opacity: 1,
        duration: 0.5,
        delay: 1,
        repeat: -1,
        yoyo: true,
        repeatDelay: 0.8,
      });

  }, []);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ fontFamily: "'Cinzel', serif" }}
      onClick={onComplete}
    >
      <div
        className="intro-bg-green absolute inset-0 opacity-0"
        style={{
          backgroundImage: "url('/assets/intro/green_street.jpg')",
          backgroundSize: "cover",
          filter: "saturate(1.3)",
        }}
      />
      <div
        className="intro-bg-grey absolute inset-0 opacity-0"
        style={{
          backgroundImage: "url('/assets/intro/grey_street.jpg')",
          backgroundSize: "cover",
          filter: "saturate(0.2) brightness(0.7)",
        }}
      />

      <p
        className="intro-text-year absolute text-white text-xl tracking-widest opacity-0"
        style={{ transform: "translateY(20px)" }}
      >
        MILLBROOK — FIVE YEARS AGO
      </p>

      <h1
        className="intro-title relative text-white text-6xl font-bold opacity-0 text-center"
        style={{ transform: "translateY(30px)", textShadow: "0 0 40px #00ff88" }}
      >
        THE LAST GREEN STREET
      </h1>

      <p className="intro-subtitle relative text-green-300 text-lg mt-4 opacity-0 tracking-widest">
        A SUSTAIN-ED STORY
      </p>

      <p className="intro-press relative text-white/60 text-sm mt-16 opacity-0">
        CLICK ANYWHERE TO BEGIN
      </p>
    </div>
  );
}
```

### Appliance Glow Effect

```typescript
// When appliance is ON — emit warm orange glow
const glowLayer = new BABYLON.GlowLayer("glow", scene);
glowLayer.intensity = 0.5;

function setApplianceGlow(mesh: BABYLON.Mesh, isOn: boolean): void {
  if (isOn) {
    glowLayer.addIncludedOnlyMesh(mesh);
    mesh.material.emissiveColor = new BABYLON.Color3(1, 0.5, 0);
  } else {
    glowLayer.removeIncludedOnlyMesh(mesh);
    mesh.material.emissiveColor = BABYLON.Color3.Black();
  }
}
```

### Tree Health System

```typescript
// Tree visually degrades with CO₂ level
function updateTreeHealth(co2Level: number, treeMesh: BABYLON.Mesh): void {
  // Interpolate leaf color: green → yellow → brown
  const health = Math.max(0, 1 - co2Level / 100);
  const greenColor = new BABYLON.Color3(0.1, 0.6, 0.1);
  const deadColor = new BABYLON.Color3(0.5, 0.35, 0.1);
  const current = BABYLON.Color3.Lerp(deadColor, greenColor, health);

  (treeMesh.material as BABYLON.StandardMaterial).diffuseColor = current;

  // Scale down if near dead
  const targetScale = 0.5 + health * 0.5;
  treeMesh.scaling = new BABYLON.Vector3(targetScale, targetScale, targetScale);
}
```

---

## 8. React UI Layer

### HUD — Energy Meter

```tsx
// src/ui/HUD/EnergyMeter.tsx
import { useEnergyStore } from "../../state/energyStore";

export function EnergyMeter() {
  const { currentWatts, totalKwh, totalCO2, environmentState } =
    useEnergyStore();

  const maxWatts = 5000;
  const fillPct = Math.min((currentWatts / maxWatts) * 100, 100);

  const barColor =
    fillPct < 30 ? "#22c55e"    // green
    : fillPct < 60 ? "#f59e0b"  // amber
    : "#ef4444";                // red

  return (
    <div className="fixed top-4 left-4 w-64 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      {/* Header */}
      <div className="px-4 py-2 border-b border-white/10">
        <p className="text-white/50 text-xs tracking-widest uppercase">
          House Energy
        </p>
      </div>

      <div className="p-4 space-y-3">
        {/* Watt bar */}
        <div>
          <div className="flex justify-between text-xs text-white/70 mb-1">
            <span>Current Load</span>
            <span className="font-mono" style={{ color: barColor }}>
              {currentWatts.toFixed(0)} W
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${fillPct}%`, backgroundColor: barColor }}
            />
          </div>
        </div>

        {/* CO₂ */}
        <div className="flex justify-between">
          <span className="text-white/60 text-sm">CO₂ Released</span>
          <span className="text-orange-300 font-mono text-sm">
            {totalCO2.toFixed(3)} kg
          </span>
        </div>

        {/* kWh */}
        <div className="flex justify-between">
          <span className="text-white/60 text-sm">Energy Used</span>
          <span className="text-yellow-300 font-mono text-sm">
            {totalKwh.toFixed(4)} kWh
          </span>
        </div>

        {/* Environment badge */}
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
          {environmentState === "clean" && "🌿 CLEAN AIR"}
          {environmentState === "mild" && "⚠️ MILD POLLUTION"}
          {environmentState === "moderate" && "🟠 MODERATE POLLUTION"}
          {environmentState === "severe" && "🔴 SEVERE POLLUTION"}
        </div>
      </div>
    </div>
  );
}
```

### Dialogue Box

```tsx
// src/ui/Dialogue/DialogueBox.tsx
import { useState, useEffect } from "react";

interface DialogueLine {
  speaker: string;
  text: string;
  avatar?: string;
}

interface DialogueBoxProps {
  lines: DialogueLine[];
  onComplete: () => void;
}

export function DialogueBox({ lines, onComplete }: DialogueBoxProps) {
  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const line = lines[currentLine];

  // Typewriter effect
  useEffect(() => {
    setDisplayedText("");
    setIsTyping(true);
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(line.text.slice(0, i + 1));
      i++;
      if (i >= line.text.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 28);
    return () => clearInterval(interval);
  }, [currentLine]);

  const advance = () => {
    if (isTyping) {
      setDisplayedText(line.text);
      setIsTyping(false);
      return;
    }
    if (currentLine < lines.length - 1) {
      setCurrentLine((n) => n + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div
      className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[600px] rounded-2xl p-5 cursor-pointer"
      style={{
        background: "rgba(0,0,0,0.80)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 0 40px rgba(0,255,136,0.08)",
      }}
      onClick={advance}
    >
      <div className="flex gap-4 items-start">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-green-900 flex-shrink-0 overflow-hidden border-2 border-green-500/40">
          {line.avatar && (
            <img src={line.avatar} className="w-full h-full object-cover" />
          )}
        </div>

        {/* Text */}
        <div className="flex-1">
          <p className="text-green-400 text-xs font-semibold tracking-widest uppercase mb-1">
            {line.speaker}
          </p>
          <p className="text-white/90 text-sm leading-relaxed">
            {displayedText}
            {isTyping && (
              <span className="inline-block w-0.5 h-4 bg-green-400 ml-0.5 animate-pulse" />
            )}
          </p>
        </div>
      </div>

      {/* Advance indicator */}
      {!isTyping && (
        <div className="text-right mt-2">
          <span className="text-white/30 text-xs animate-bounce inline-block">
            ▼ CLICK TO CONTINUE
          </span>
        </div>
      )}

      {/* Progress dots */}
      <div className="flex justify-center gap-1.5 mt-3">
        {lines.map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full transition-colors"
            style={{
              backgroundColor: i === currentLine ? "#22c55e" : "rgba(255,255,255,0.2)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
```

### Mission Panel

```tsx
// src/ui/HUD/MissionPanel.tsx
import { useMissionStore } from "../../state/missionStore";

export function MissionPanel() {
  const { currentMission, completedObjectives } = useMissionStore();

  if (!currentMission) return null;

  return (
    <div
      className="fixed top-4 right-4 w-72 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="px-4 py-2 border-b border-white/10 flex items-center gap-2">
        <span className="text-yellow-400">📋</span>
        <p className="text-white/50 text-xs tracking-widest uppercase">
          Mission
        </p>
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
                <span className={`text-sm mt-0.5 ${done ? "text-green-400" : "text-white/30"}`}>
                  {done ? "✓" : "○"}
                </span>
                <p className={`text-sm ${done ? "text-white/40 line-through" : "text-white/80"}`}>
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
```

---

## 9. State Management

### Energy Store

```typescript
// src/state/energyStore.ts
import { create } from "zustand";

type EnvironmentState = "clean" | "mild" | "moderate" | "severe";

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
  updateEnvironmentState: (watts: number) => void;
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

  updateEnvironmentState: (watts) => {
    const state: EnvironmentState =
      watts <= 500 ? "clean"
      : watts <= 1500 ? "mild"
      : watts <= 3000 ? "moderate"
      : "severe";
    set({ environmentState: state });
  },
}));
```

### Mission Store

```typescript
// src/state/missionStore.ts
import { create } from "zustand";

interface Objective {
  id: string;
  text: string;
}

interface Mission {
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
}

export const useMissionStore = create<MissionStore>((set) => ({
  currentMission: null,
  completedObjectives: [],
  completedMissions: [],

  setMission: (mission) => set({ currentMission: mission }),

  completeObjective: (id) =>
    set((s) => ({
      completedObjectives: [...s.completedObjectives, id],
    })),

  completeMission: (id) =>
    set((s) => ({
      completedMissions: [...s.completedMissions, id],
    })),
}));
```

---

## 10. Asset Pipeline

### Free Asset Sources

| Platform | URL | License | Best For |
|----------|-----|---------|----------|
| PolyPizza | poly.pizza | CC0 (free) | Low-poly characters, furniture |
| Quaternius | quaternius.com | CC0 | Low-poly packs (nature, urban) |
| Sketchfab | sketchfab.com/3d-models?features=downloadable | Varies | Detailed models |
| KhronosGroup | github.com/KhronosGroup/glTF-Sample-Assets | CC0 | Testing & reference |

### Recommended Downloads

```
From PolyPizza / Quaternius:
  ✓ Ultimate Modular Houses Pack    → house, rooms
  ✓ Nature Pack                     → trees, bushes, grass
  ✓ City Pack                       → street, road, lamp posts
  ✓ Appliances Pack                 → fridge, AC, fan
  ✓ Solar Panel                     → rooftop installation
  ✓ Character Pack                  → Kai (player character for cutscenes)
```

### Loading Assets in Babylon.js

```typescript
import { SceneLoader } from "@babylonjs/core";
import "@babylonjs/loaders/glTF";

async function loadModel(path: string, scene: BABYLON.Scene) {
  const result = await SceneLoader.ImportMeshAsync(
    "",           // load all meshes
    "/assets/models/",
    path,
    scene
  );
  return result.meshes;
}

// Usage
const houseMeshes = await loadModel("environment/house.glb", scene);
const fridgeMesh = await loadModel("appliances/refrigerator.glb", scene);
```

### Art Style Guide

Keep all assets visually consistent:

- **Style:** Low-poly with flat or slightly textured materials
- **Palette:** Warm muted tones for the grey/polluted state; vivid saturated tones for clean state
- **Scale:** 1 unit = 1 meter. Character height = 1.7 units
- **Format:** GLB (binary GLTF — single file, smaller, faster to load)

---

## 11. Audio Design

### Audio Plan

| Trigger | Sound | Type |
|---------|-------|------|
| Game start | Soft piano theme | Background music |
| Clean environment | Birds chirping | Ambient loop |
| Pollution building | City hum, distant traffic | Ambient loop |
| Severe pollution | Industrial noise | Ambient loop |
| Appliance ON | Click, hum | One-shot SFX |
| Appliance OFF | Click, silence | One-shot SFX |
| Mission complete | Chime, uplifting | One-shot SFX |
| Net zero achieved | Full orchestral sting | Cinematic SFX |

### Audio Manager

```typescript
// src/systems/AudioManager.ts
import { Howl, Howler } from "howler";

export class AudioManager {
  private ambientSound: Howl | null = null;

  playAmbient(state: "clean" | "mild" | "moderate" | "severe"): void {
    this.ambientSound?.fade(this.ambientSound.volume(), 0, 1000);
    setTimeout(() => this.ambientSound?.stop(), 1000);

    const src =
      state === "clean"
        ? "/assets/audio/ambient_birds.mp3"
        : "/assets/audio/ambient_city.mp3";

    this.ambientSound = new Howl({
      src: [src],
      loop: true,
      volume: 0,
    });
    this.ambientSound.play();
    this.ambientSound.fade(0, 0.6, 1000);
  }

  playSFX(name: "appliance_on" | "appliance_off" | "mission_complete"): void {
    new Howl({ src: [`/assets/audio/${name}.mp3`], volume: 0.8 }).play();
  }
}
```

---

## 12. Deployment

### Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks: {
          babylon: ["@babylonjs/core"],
          babylonLoaders: ["@babylonjs/loaders"],
          react: ["react", "react-dom"],
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ["@babylonjs/core"],
  },
});
```

### Deploy to Vercel

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-org/sustain-ed.git
git push origin main

# 2. Connect to Vercel
# Go to vercel.com → New Project → Import from GitHub
# Framework preset: Vite
# Build command: npm run build
# Output directory: dist

# 3. Done — get shareable URL instantly
```

### Performance Targets

| Metric | Target |
|--------|--------|
| Initial load | < 5 seconds on average laptop |
| Steady FPS | 30–60 fps |
| Total bundle size | < 8 MB (lazy load 3D assets) |
| Mobile support | Tablet-friendly (touch controls optional) |

---

## 13. Development Roadmap

### Week 1 — Foundation

- [ ] Project scaffold with Vite + React + Tailwind
- [ ] Babylon.js canvas mounted in React
- [ ] Basic street scene with placeholder geometry
- [ ] Player movement (WASD + mouse look)
- [ ] Zustand stores wired up

### Week 2 — Core Game

- [ ] Load GLTF house and street models
- [ ] Appliance interaction system (click to toggle)
- [ ] Energy simulation running
- [ ] Environment system (sky color changes)
- [ ] Basic HUD (energy meter, CO₂ counter)

### Week 3 — Story & Polish

- [ ] Intro cinematic (GSAP overlay)
- [ ] Dialogue system with typewriter effect
- [ ] Mission system (3 missions)
- [ ] Particle effects (pollution smoke)
- [ ] Tree health animation
- [ ] Audio integration

### Week 4 — Demo Ready

- [ ] Net-zero win condition + ending sequence
- [ ] Loading screen with progress bar
- [ ] Performance optimization
- [ ] Mobile-friendly UI adjustments
- [ ] Deploy to Vercel
- [ ] Playtesting with actual school-age users

---

## Quick Reference: Key Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npx tsc --noEmit
```

---

## Learning Outcomes Checklist

By the time a student completes the game, they will have discovered — through play, not instruction:

- [x] Which household appliances consume the most energy
- [x] What CO₂ emissions look like as a physical change in the world
- [x] The difference between energy consumption and energy generation
- [x] How renewable energy (solar) offsets fossil fuel use
- [x] That small individual actions multiply across a community
- [x] What "net-zero" means — not zero use, but balanced generation and consumption

---

*Built for Build for Better · Thermax | Team Mindforge | Sona College of Technology*

*SUSTAIN-ED — Making sustainability education experiential, not abstract.*
