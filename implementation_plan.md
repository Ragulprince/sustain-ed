# SUSTAIN-ED: Story-Driven Sustainability Learning Game

A 3D game built with React + Babylon.js where school children explore a neighborhood, discover energy waste, and learn about sustainability through interactive gameplay.

## User Review Required

> [!IMPORTANT]
> **No 3D model assets (GLB files) are available.** All 3D geometry (houses, streets, trees, appliances, solar panels) will be built **procedurally** using Babylon.js primitives (boxes, cylinders, spheres). This gives a charming low-poly style without needing external models.

> [!IMPORTANT]
> **No audio files are available.** The `AudioManager` will be implemented as a stub — the system structure will be in place, but sounds won't play until MP3 files are provided.

> [!NOTE]
> The spec calls for TailwindCSS v4. This will be installed using the `@tailwindcss/vite` plugin approach.

---

## Proposed Changes

### Project Scaffold

#### [NEW] [vite.config.ts](file:///g:/sustain%20ed/vite.config.ts)
Vite config with React plugin, TailwindCSS v4 plugin, and Babylon.js chunking.

#### [NEW] [tsconfig.json](file:///g:/sustain%20ed/tsconfig.json)
TypeScript config targeting ES2020.

#### [NEW] [index.html](file:///g:/sustain%20ed/index.html)
Entry HTML with Google Fonts (Outfit, Inter), meta tags, and canvas mount.

#### [NEW] [package.json](file:///g:/sustain%20ed/package.json)
All dependencies as specified in the doc.

---

### State Management (Zustand)

#### [NEW] [gameStore.ts](file:///g:/sustain%20ed/src/state/gameStore.ts)
Global game state: current scene, player position, tooltip, game phase.

#### [NEW] [energyStore.ts](file:///g:/sustain%20ed/src/state/energyStore.ts)
Energy simulation: watts, kWh, CO₂, appliance toggle states, environment state.

#### [NEW] [missionStore.ts](file:///g:/sustain%20ed/src/state/missionStore.ts)
Mission progress: current mission, completed objectives, completed missions.

---

### Game Data

#### [NEW] [appliances.ts](file:///g:/sustain%20ed/src/data/appliances.ts)
Full appliance definitions with wattage, room, learning facts, mesh names.

#### [NEW] [missions.ts](file:///g:/sustain%20ed/src/data/missions.ts)
Three missions: Investigate, Diagnose & Fix, Net Zero Challenge.

#### [NEW] [dialogue.ts](file:///g:/sustain%20ed/src/data/dialogue.ts)
NPC dialogue lines for Kai and the narrator across all acts.

---

### Engine Core

#### [NEW] [BaseScene.ts](file:///g:/sustain%20ed/src/engine/BaseScene.ts)
Abstract base class for all game scenes.

#### [NEW] [SceneManager.ts](file:///g:/sustain%20ed/src/engine/SceneManager.ts)
Scene lifecycle management — load, switch, dispose scenes. Render loop.

---

### Game Systems

#### [NEW] [EnergySystem.ts](file:///g:/sustain%20ed/src/systems/EnergySystem.ts)
Ticks every second, sums appliance wattage, updates kWh/CO₂/environment state.

#### [NEW] [InteractionSystem.ts](file:///g:/sustain%20ed/src/systems/InteractionSystem.ts)
Raycasting for hover highlights and click interactions on appliances.

#### [NEW] [EnvironmentSystem.ts](file:///g:/sustain%20ed/src/systems/EnvironmentSystem.ts)
Sky color, fog density, pollution particles, ambient light — all driven by wattage.

#### [NEW] [PlayerSystem.ts](file:///g:/sustain%20ed/src/systems/PlayerSystem.ts)
First-person WASD + mouse-look camera with shift-to-run.

#### [NEW] [MissionSystem.ts](file:///g:/sustain%20ed/src/systems/MissionSystem.ts)
Mission progression logic — checks objectives, advances story.

#### [NEW] [AudioManager.ts](file:///g:/sustain%20ed/src/systems/AudioManager.ts)
Audio stub with Howler.js structure (no actual audio files yet).

---

### Game Scenes (Procedural 3D)

#### [NEW] [StreetScene.ts](file:///g:/sustain%20ed/src/scenes/StreetScene.ts)
Neighborhood exterior with procedural houses, road, trees, park. Player starts here. Entrance door triggers transition to HouseScene.

#### [NEW] [HouseScene.ts](file:///g:/sustain%20ed/src/scenes/HouseScene.ts)
Interior with rooms (bedroom, kitchen, living room), rooftop with solar panel slots. All appliances are interactive procedural meshes.

#### [NEW] [IntroScene.ts](file:///g:/sustain%20ed/src/scenes/IntroScene.ts)
Minimal Babylon scene that triggers the React intro overlay.

#### [NEW] [EndingScene.ts](file:///g:/sustain%20ed/src/scenes/EndingScene.ts)
Net-zero celebration scene — sky clears, trees bloom, confetti particles.

---

### React UI Layer

#### [NEW] [main.tsx](file:///g:/sustain%20ed/src/main.tsx)
Entry point rendering `<App />`.

#### [NEW] [App.tsx](file:///g:/sustain%20ed/src/ui/App.tsx)
Main component: renders Babylon canvas + all HUD overlays. Manages game phase transitions (intro → street → house → ending).

#### [NEW] [IntroOverlay.tsx](file:///g:/sustain%20ed/src/ui/Intro/IntroOverlay.tsx)
Full-screen GSAP cinematic with text animations and background transitions.

#### [NEW] [LoadingScreen.tsx](file:///g:/sustain%20ed/src/ui/Intro/LoadingScreen.tsx)
Loading screen with progress bar.

#### [NEW] [EnergyMeter.tsx](file:///g:/sustain%20ed/src/ui/HUD/EnergyMeter.tsx)
Glassmorphic HUD showing current watts, kWh, CO₂, and environment badge.

#### [NEW] [CO2Tracker.tsx](file:///g:/sustain%20ed/src/ui/HUD/CO2Tracker.tsx)
Dedicated CO₂ display component.

#### [NEW] [MissionPanel.tsx](file:///g:/sustain%20ed/src/ui/HUD/MissionPanel.tsx)
Mission objectives checklist overlay.

#### [NEW] [DialogueBox.tsx](file:///g:/sustain%20ed/src/ui/Dialogue/DialogueBox.tsx)
Typewriter-effect dialogue with speaker avatars and progress dots.

#### [NEW] [NotebookPage.tsx](file:///g:/sustain%20ed/src/ui/Dialogue/NotebookPage.tsx)
Learning facts notebook overlay.

---

### Styling

#### [NEW] [index.css](file:///g:/sustain%20ed/src/index.css)
TailwindCSS v4 import + global styles for canvas, fonts, animations.

---

## Verification Plan

### Automated Tests
- `npm run dev` — Verify dev server starts without errors
- `npx tsc --noEmit` — Verify TypeScript compiles cleanly

### Browser Verification
1. Open `http://localhost:5173` in browser
2. Verify intro cinematic plays (text animations, background transitions)
3. Click to skip intro → verify street scene loads with 3D geometry
4. Walk with WASD → verify camera movement works
5. Approach house door → verify scene transition to interior
6. Click appliances → verify toggle on/off, glow effects, energy meter updates
7. Verify sky/fog changes when energy usage is high
8. Verify mission panel updates as objectives are completed
9. Install solar panels → verify net-zero challenge works
10. Reach net-zero → verify ending celebration
