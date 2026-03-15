import * as BABYLON from "@babylonjs/core";
import { BaseScene } from "../engine/BaseScene";
import { PlayerSystem } from "../systems/PlayerSystem";
import { EnvironmentSystem } from "../systems/EnvironmentSystem";
import { EnergySystem } from "../systems/EnergySystem";
import { InteractionSystem } from "../systems/InteractionSystem";
import { MissionSystem } from "../systems/MissionSystem";
import { useEnergyStore } from "../state/energyStore";
import { APPLIANCES } from "../data/appliances";

export class HouseScene extends BaseScene {
  private playerSystem: PlayerSystem | null = null;
  private environmentSystem: EnvironmentSystem | null = null;
  private energySystem: EnergySystem | null = null;
  private interactionSystem: InteractionSystem | null = null;
  private missionSystem: MissionSystem | null = null;
  private glowLayer: BABYLON.GlowLayer | null = null;
  public onLearningFact: ((fact: string) => void) | null = null;
  public onNetZero: (() => void) | null = null;

  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const scene = this.babylonScene;
    scene.collisionsEnabled = true;
    scene.gravity = new BABYLON.Vector3(0, -0.5, 0);

    // Lighting
    const sun = new BABYLON.HemisphericLight("sun", new BABYLON.Vector3(0, 1, 0), scene);
    sun.intensity = 0.85;
    sun.diffuse = new BABYLON.Color3(1, 0.95, 0.88);
    sun.groundColor = new BABYLON.Color3(0.4, 0.38, 0.35);

    this.glowLayer = new BABYLON.GlowLayer("glow", scene);
    this.glowLayer.intensity = 0.5;

    this.buildFloor(scene);
    this.buildWalls(scene);
    this.buildRoomDividers(scene);
    this.buildAppliances(scene);
    this.buildRooftop(scene);
    this.createRoomLabel(scene, "LIVING ROOM", new BABYLON.Vector3(5, 3.5, 3));
    this.createRoomLabel(scene, "KITCHEN", new BABYLON.Vector3(-5, 3.5, 3));
    this.createRoomLabel(scene, "BEDROOM", new BABYLON.Vector3(0, 3.5, -6));
    this.createRoomLabel(scene, "ROOFTOP - Press R", new BABYLON.Vector3(8, 3.5, -6));

    // Player
    this.playerSystem = new PlayerSystem(scene, canvas);
    this.playerSystem.setPosition(new BABYLON.Vector3(0, 1.7, 8));
    this.playerSystem.setTarget(new BABYLON.Vector3(0, 1.7, 0));

    // Systems
    this.environmentSystem = new EnvironmentSystem(scene);
    this.energySystem = new EnergySystem();
    this.energySystem.start();
    this.interactionSystem = new InteractionSystem(scene, this.energySystem);
    if (this.onLearningFact) {
      this.interactionSystem.setLearningFactCallback(this.onLearningFact);
    }
    this.missionSystem = new MissionSystem();
    this.missionSystem.start();

    // Update loop
    scene.registerBeforeRender(() => {
      const watts = useEnergyStore.getState().currentWatts;
      this.environmentSystem?.updateForWattage(watts);
      if (watts <= 0 && this.onNetZero) this.onNetZero();
    });

    // Room navigation keys
    scene.actionManager = new BABYLON.ActionManager(scene);
    const registerKey = (key: string, room: string) => {
      scene.actionManager!.registerAction(
        new BABYLON.ExecuteCodeAction(
          { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: key },
          () => this.teleportToRoom(room)
        )
      );
    };
    registerKey("r", "rooftop");
    registerKey("1", "living_room");
    registerKey("2", "kitchen");
    registerKey("3", "bedroom");
    registerKey("4", "rooftop");
  }

  teleportToRoom(room: string): void {
    const positions: Record<string, BABYLON.Vector3> = {
      living_room: new BABYLON.Vector3(5, 1.7, 3),
      kitchen: new BABYLON.Vector3(-5, 1.7, 3),
      bedroom: new BABYLON.Vector3(0, 1.7, -5),
      rooftop: new BABYLON.Vector3(0, 7.5, 0),
    };
    const pos = positions[room];
    if (pos) {
      this.playerSystem?.setPosition(pos);
      this.playerSystem?.setTarget(new BABYLON.Vector3(pos.x, pos.y, pos.z + 2));
    }
  }

  private buildFloor(scene: BABYLON.Scene): void {
    const floor = BABYLON.MeshBuilder.CreateGround("floor", { width: 20, height: 20 }, scene);
    const fm = new BABYLON.StandardMaterial("floorMat", scene);
    fm.diffuseColor = new BABYLON.Color3(0.65, 0.55, 0.4);
    fm.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    floor.material = fm;
    floor.checkCollisions = true;

    const rf = BABYLON.MeshBuilder.CreateGround("roofFloor", { width: 20, height: 20 }, scene);
    rf.position.y = 6;
    const rfm = new BABYLON.StandardMaterial("roofFloorMat", scene);
    rfm.diffuseColor = new BABYLON.Color3(0.6, 0.58, 0.55);
    rfm.specularColor = BABYLON.Color3.Black();
    rf.material = rfm;
    rf.checkCollisions = true;
  }

  private buildWalls(scene: BABYLON.Scene): void {
    const wm = new BABYLON.StandardMaterial("wallMat", scene);
    wm.diffuseColor = new BABYLON.Color3(0.85, 0.82, 0.75);
    wm.specularColor = BABYLON.Color3.Black();
    const mkWall = (n: string, w: number, h: number, d: number, p: BABYLON.Vector3) => {
      const wall = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene);
      wall.position = p;
      wall.material = wm.clone(n + "Mat");
      wall.checkCollisions = true;
    };
    mkWall("wallN", 20, 5, 0.3, new BABYLON.Vector3(0, 2.5, -10));
    mkWall("wallS", 20, 5, 0.3, new BABYLON.Vector3(0, 2.5, 10));
    mkWall("wallE", 0.3, 5, 20, new BABYLON.Vector3(10, 2.5, 0));
    mkWall("wallW", 0.3, 5, 20, new BABYLON.Vector3(-10, 2.5, 0));
    const ceil = BABYLON.MeshBuilder.CreateBox("ceiling", { width: 20, height: 0.3, depth: 20 }, scene);
    ceil.position.y = 5.15;
    const cm = new BABYLON.StandardMaterial("ceilMat", scene);
    cm.diffuseColor = new BABYLON.Color3(0.9, 0.88, 0.85);
    cm.specularColor = BABYLON.Color3.Black();
    ceil.material = cm;
  }

  private buildRoomDividers(scene: BABYLON.Scene): void {
    const dm = new BABYLON.StandardMaterial("divMat", scene);
    dm.diffuseColor = new BABYLON.Color3(0.78, 0.75, 0.7);
    dm.specularColor = BABYLON.Color3.Black();
    const d1 = BABYLON.MeshBuilder.CreateBox("divKL", { width: 0.2, height: 4, depth: 8 }, scene);
    d1.position = new BABYLON.Vector3(0, 2, 4);
    d1.material = dm.clone("d1Mat");
    d1.checkCollisions = true;
    const d2 = BABYLON.MeshBuilder.CreateBox("divBR", { width: 14, height: 4, depth: 0.2 }, scene);
    d2.position = new BABYLON.Vector3(-1, 2, -2);
    d2.material = dm.clone("d2Mat");
    d2.checkCollisions = true;
  }

  private buildAppliances(scene: BABYLON.Scene): void {
    const positions: Record<string, [BABYLON.Vector3, () => BABYLON.Mesh]> = {
      ac_bedroom: [new BABYLON.Vector3(-3, 4, -7), () => this.mkBox(scene, "AC_Unit", 2.5, 0.6, 0.5, 0.9, 0.92, 0.95)],
      fan_bedroom: [new BABYLON.Vector3(0, 4.8, -6), () => this.mkBox(scene, "Fan", 1.2, 0.15, 1.2, 0.3, 0.28, 0.25)],
      light_bedroom_1: [new BABYLON.Vector3(-4, 4.5, -6), () => this.mkSphere(scene, "Light_Bedroom_1", 0.35, 1, 0.95, 0.7, true)],
      light_bedroom_2: [new BABYLON.Vector3(0, 4.5, -6), () => this.mkSphere(scene, "Light_Bedroom_2", 0.35, 1, 0.95, 0.7, true)],
      light_bedroom_3: [new BABYLON.Vector3(4, 4.5, -6), () => this.mkSphere(scene, "Light_Bedroom_3", 0.35, 1, 0.95, 0.7, true)],
      fridge_kitchen: [new BABYLON.Vector3(-8, 1.2, 6), () => this.mkBox(scene, "Fridge", 1.2, 2.4, 1, 0.92, 0.92, 0.92)],
      microwave_kitchen: [new BABYLON.Vector3(-5, 1.5, 7), () => this.mkBox(scene, "Microwave", 0.8, 0.5, 0.5, 0.2, 0.2, 0.22)],
      tv_living: [new BABYLON.Vector3(8, 1.8, 5), () => this.mkBox(scene, "TV", 2.5, 1.5, 0.15, 0.05, 0.05, 0.08)],
      light_living_1: [new BABYLON.Vector3(4, 4.5, 6), () => this.mkSphere(scene, "Light_Living_1", 0.35, 1, 0.95, 0.7, true)],
      light_living_2: [new BABYLON.Vector3(7, 4.5, 3), () => this.mkSphere(scene, "Light_Living_2", 0.35, 1, 0.95, 0.7, true)],
      heater_living: [new BABYLON.Vector3(6, 0.6, 1), () => this.mkBox(scene, "Heater", 1.2, 1.2, 0.4, 0.85, 0.3, 0.1)],
    };

    for (const [id, [pos, builder]] of Object.entries(positions)) {
      const mesh = builder();
      mesh.position = pos;
      const app = APPLIANCES.find(a => a.id === id);
      if (app?.isOn && mesh.material instanceof BABYLON.StandardMaterial) {
        mesh.material.emissiveColor = new BABYLON.Color3(1, 0.5, 0);
      }
    }
  }

  private buildRooftop(scene: BABYLON.Scene): void {
    const rm = new BABYLON.StandardMaterial("railMat", scene);
    rm.diffuseColor = new BABYLON.Color3(0.4, 0.4, 0.45);
    rm.specularColor = BABYLON.Color3.Black();
    const mkRail = (n: string, w: number, d: number, p: BABYLON.Vector3) => {
      const r = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: 1, depth: d }, scene);
      r.position = p; r.material = rm; r.checkCollisions = true;
    };
    mkRail("rN", 20, 0.15, new BABYLON.Vector3(0, 6.5, -10));
    mkRail("rS", 20, 0.15, new BABYLON.Vector3(0, 6.5, 10));
    mkRail("rE", 0.15, 20, new BABYLON.Vector3(10, 6.5, 0));
    mkRail("rW", 0.15, 20, new BABYLON.Vector3(-10, 6.5, 0));

    const sPos = [
      new BABYLON.Vector3(-4, 6.25, -3), new BABYLON.Vector3(0, 6.25, -3),
      new BABYLON.Vector3(4, 6.25, -3), new BABYLON.Vector3(-2, 6.25, 2),
    ];
    const sIds = ["solar_panel_1", "solar_panel_2", "solar_panel_3", "solar_panel_4"];

    sIds.forEach((id, i) => {
      const app = APPLIANCES.find(a => a.id === id);
      if (!app) return;
      const base = BABYLON.MeshBuilder.CreateBox(app.meshName + "_base", { width: 3, height: 0.1, depth: 2 }, scene);
      base.position = sPos[i];
      const bm = new BABYLON.StandardMaterial(app.meshName + "_bm", scene);
      bm.diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.55);
      bm.specularColor = BABYLON.Color3.Black();
      base.material = bm;

      const panel = BABYLON.MeshBuilder.CreateBox(app.meshName, { width: 2.8, height: 0.1, depth: 1.8 }, scene);
      panel.position = new BABYLON.Vector3(sPos[i].x, sPos[i].y + 0.3, sPos[i].z);
      panel.rotation.x = -Math.PI / 8;
      const pm = new BABYLON.StandardMaterial(app.meshName + "_pm", scene);
      pm.diffuseColor = new BABYLON.Color3(0.2, 0.25, 0.5);
      pm.alpha = 0.3;
      pm.specularColor = new BABYLON.Color3(0.3, 0.3, 0.4);
      panel.material = pm;

      scene.registerBeforeRender(() => {
        const isOn = useEnergyStore.getState().applianceStates[id];
        pm.alpha = isOn ? 1 : 0.3;
        pm.emissiveColor = isOn ? new BABYLON.Color3(0.05, 0.1, 0.3) : BABYLON.Color3.Black();
        pm.diffuseColor = isOn ? new BABYLON.Color3(0.1, 0.15, 0.4) : new BABYLON.Color3(0.2, 0.25, 0.5);
      });
    });
  }

  private mkBox(scene: BABYLON.Scene, n: string, w: number, h: number, d: number, r: number, g: number, b: number): BABYLON.Mesh {
    const m = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene);
    const mat = new BABYLON.StandardMaterial(n + "Mat", scene);
    mat.diffuseColor = new BABYLON.Color3(r, g, b);
    mat.specularColor = BABYLON.Color3.Black();
    m.material = mat;
    return m;
  }

  private mkSphere(scene: BABYLON.Scene, n: string, diam: number, r: number, g: number, b: number, glow = false): BABYLON.Mesh {
    const m = BABYLON.MeshBuilder.CreateSphere(n, { diameter: diam }, scene);
    const mat = new BABYLON.StandardMaterial(n + "Mat", scene);
    mat.diffuseColor = new BABYLON.Color3(r, g, b);
    if (glow) mat.emissiveColor = new BABYLON.Color3(r * 0.9, g * 0.8, b * 0.5);
    mat.specularColor = BABYLON.Color3.Black();
    m.material = mat;
    return m;
  }

  private createRoomLabel(scene: BABYLON.Scene, text: string, pos: BABYLON.Vector3): void {
    const p = BABYLON.MeshBuilder.CreatePlane("lbl_" + text.replace(/\s/g, ""), { width: 4, height: 0.6 }, scene);
    p.position = pos;
    p.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const t = new BABYLON.DynamicTexture("lt_" + text, { width: 512, height: 64 }, scene, false);
    t.drawText(text, null, 45, "bold 28px Outfit", "#FFF", "transparent", true);
    const mt = new BABYLON.StandardMaterial("lm_" + text, scene);
    mt.diffuseTexture = t;
    mt.emissiveColor = new BABYLON.Color3(0.4, 0.4, 0.5);
    mt.specularColor = BABYLON.Color3.Black();
    mt.useAlphaFromDiffuseTexture = true;
    p.material = mt;
  }

  dispose(): void {
    this.energySystem?.stop();
    this.missionSystem?.stop();
    this.playerSystem?.dispose();
    this.environmentSystem?.dispose();
    this.interactionSystem?.dispose();
    this.glowLayer?.dispose();
    super.dispose();
  }
}
