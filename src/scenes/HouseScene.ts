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
  public onRoomEnter: ((room: string) => void) | null = null;
  private lastRoom = "";

  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const scene = this.babylonScene;
    scene.collisionsEnabled = true;
    scene.gravity = new BABYLON.Vector3(0, -0.5, 0);

    // Warm interior lighting
    const sun = new BABYLON.HemisphericLight("sun", new BABYLON.Vector3(0.2, 1, 0.1), scene);
    sun.intensity = 0.75;
    sun.diffuse = new BABYLON.Color3(1, 0.95, 0.88);
    sun.groundColor = new BABYLON.Color3(0.5, 0.45, 0.4);

    this.glowLayer = new BABYLON.GlowLayer("glow", scene);
    this.glowLayer.intensity = 0.6;

    // Build everything
    this.buildStructure(scene);
    this.buildLivingRoom(scene);
    this.buildKitchen(scene);
    this.buildBedroom(scene);
    this.buildRooftop(scene);
    this.buildAppliances(scene);

    // Player
    this.playerSystem = new PlayerSystem(scene, canvas);
    this.playerSystem.setPosition(new BABYLON.Vector3(5, 1.7, 8));
    this.playerSystem.setTarget(new BABYLON.Vector3(5, 1.7, 4));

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

    // Update loop — environment + room detection + net-zero check
    scene.registerBeforeRender(() => {
      const watts = useEnergyStore.getState().currentWatts;
      this.environmentSystem?.updateForWattage(watts);
      if (watts <= 0 && this.onNetZero) this.onNetZero();

      // Detect which room player is in
      if (this.playerSystem) {
        const pos = this.playerSystem.getCamera().position;
        let room = "";
        if (pos.y > 5.5) room = "rooftop";
        else if (pos.z < -2) room = "bedroom";
        else if (pos.x < 0) room = "kitchen";
        else room = "living_room";
        if (room !== this.lastRoom) {
          this.lastRoom = room;
          this.onRoomEnter?.(room);
        }
      }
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
      living_room: new BABYLON.Vector3(5, 1.7, 5),
      kitchen: new BABYLON.Vector3(-5, 1.7, 5),
      bedroom: new BABYLON.Vector3(0, 1.7, -5),
      rooftop: new BABYLON.Vector3(0, 7.5, 0),
    };
    const pos = positions[room];
    if (pos) {
      this.playerSystem?.setPosition(pos);
      this.playerSystem?.setTarget(new BABYLON.Vector3(pos.x, pos.y, pos.z + 2));
    }
  }

  // ===== STRUCTURE =====
  private buildStructure(scene: BABYLON.Scene): void {
    // --- Living room floor (warm wood) ---
    const lrFloor = BABYLON.MeshBuilder.CreateGround("lrFloor", { width: 10, height: 12 }, scene);
    lrFloor.position = new BABYLON.Vector3(5, 0, 4);
    this.applyMat(scene, lrFloor, "lrFloorMat", 0.55, 0.38, 0.22, 0.15);
    lrFloor.checkCollisions = true;

    // --- Kitchen floor (light tile) ---
    const kFloor = BABYLON.MeshBuilder.CreateGround("kFloor", { width: 10, height: 12 }, scene);
    kFloor.position = new BABYLON.Vector3(-5, 0, 4);
    this.applyMat(scene, kFloor, "kFloorMat", 0.82, 0.78, 0.72, 0.2);
    kFloor.checkCollisions = true;

    // --- Bedroom floor (soft carpet) ---
    const brFloor = BABYLON.MeshBuilder.CreateGround("brFloor", { width: 20, height: 8 }, scene);
    brFloor.position = new BABYLON.Vector3(0, 0, -6);
    this.applyMat(scene, brFloor, "brFloorMat", 0.45, 0.38, 0.55, 0.05);
    brFloor.checkCollisions = true;

    // --- Rooftop floor ---
    const rfFloor = BABYLON.MeshBuilder.CreateGround("rfFloor", { width: 20, height: 20 }, scene);
    rfFloor.position.y = 6;
    this.applyMat(scene, rfFloor, "rfFloorMat", 0.6, 0.58, 0.55);
    rfFloor.checkCollisions = true;

    // --- Outer walls (each room has distinct color) ---
    // Living room walls — warm cream
    this.mkWall(scene, "wallE", 0.3, 5, 20, new BABYLON.Vector3(10, 2.5, 0), 0.9, 0.85, 0.75);
    // Kitchen walls — pale mint
    this.mkWall(scene, "wallW", 0.3, 5, 20, new BABYLON.Vector3(-10, 2.5, 0), 0.82, 0.9, 0.82);
    // Front wall
    this.mkWall(scene, "wallS", 20, 5, 0.3, new BABYLON.Vector3(0, 2.5, 10), 0.88, 0.84, 0.78);
    // Bedroom back wall — soft lavender
    this.mkWall(scene, "wallN", 20, 5, 0.3, new BABYLON.Vector3(0, 2.5, -10), 0.8, 0.78, 0.88);

    // Ceiling
    const ceil = BABYLON.MeshBuilder.CreateBox("ceil", { width: 20, height: 0.3, depth: 20 }, scene);
    ceil.position.y = 5.15;
    this.applyMat(scene, ceil, "ceilMat", 0.95, 0.93, 0.9);

    // --- Room dividers ---
    // Kitchen | Living room divider (partial wall with doorway)
    const dKL1 = BABYLON.MeshBuilder.CreateBox("dKL1", { width: 0.2, height: 4, depth: 4 }, scene);
    dKL1.position = new BABYLON.Vector3(0, 2, 7.5);
    this.applyMat(scene, dKL1, "dKL1Mat", 0.82, 0.78, 0.72); dKL1.checkCollisions = true;
    const dKL2 = BABYLON.MeshBuilder.CreateBox("dKL2", { width: 0.2, height: 4, depth: 2 }, scene);
    dKL2.position = new BABYLON.Vector3(0, 2, 0);
    this.applyMat(scene, dKL2, "dKL2Mat", 0.82, 0.78, 0.72); dKL2.checkCollisions = true;

    // Bedroom divider — doorway opening
    const dBR1 = BABYLON.MeshBuilder.CreateBox("dBR1", { width: 7, height: 4, depth: 0.2 }, scene);
    dBR1.position = new BABYLON.Vector3(-6.5, 2, -2);
    this.applyMat(scene, dBR1, "dBR1Mat", 0.78, 0.76, 0.84); dBR1.checkCollisions = true;
    const dBR2 = BABYLON.MeshBuilder.CreateBox("dBR2", { width: 7, height: 4, depth: 0.2 }, scene);
    dBR2.position = new BABYLON.Vector3(6.5, 2, -2);
    this.applyMat(scene, dBR2, "dBR2Mat", 0.78, 0.76, 0.84); dBR2.checkCollisions = true;
    // Header above doorway
    const dBR3 = BABYLON.MeshBuilder.CreateBox("dBR3", { width: 6, height: 1.2, depth: 0.2 }, scene);
    dBR3.position = new BABYLON.Vector3(0, 3.9, -2);
    this.applyMat(scene, dBR3, "dBR3Mat", 0.78, 0.76, 0.84);

    // Room signs on walls
    this.createWallSign(scene, "LIVING ROOM", new BABYLON.Vector3(9.8, 4, 5), Math.PI / 2);
    this.createWallSign(scene, "KITCHEN", new BABYLON.Vector3(-9.8, 4, 5), -Math.PI / 2);
    this.createWallSign(scene, "BEDROOM", new BABYLON.Vector3(0, 4, -9.8), 0);
  }

  // ===== LIVING ROOM =====
  private buildLivingRoom(scene: BABYLON.Scene): void {
    // Sofa — L-shaped
    const sofaSeat = BABYLON.MeshBuilder.CreateBox("sofaSeat", { width: 3, height: 0.5, depth: 1.2 }, scene);
    sofaSeat.position = new BABYLON.Vector3(5, 0.4, 3);
    this.applyMat(scene, sofaSeat, "sofaMat", 0.3, 0.35, 0.5);
    const sofaBack = BABYLON.MeshBuilder.CreateBox("sofaBack", { width: 3, height: 0.7, depth: 0.25 }, scene);
    sofaBack.position = new BABYLON.Vector3(5, 0.8, 2.4);
    this.applyMat(scene, sofaBack, "sofaBackMat", 0.25, 0.3, 0.45);
    // Cushions
    const c1 = BABYLON.MeshBuilder.CreateBox("cush1", { width: 0.6, height: 0.25, depth: 0.5 }, scene);
    c1.position = new BABYLON.Vector3(4, 0.75, 3.1);
    this.applyMat(scene, c1, "c1Mat", 0.8, 0.4, 0.3);
    const c2 = BABYLON.MeshBuilder.CreateBox("cush2", { width: 0.6, height: 0.25, depth: 0.5 }, scene);
    c2.position = new BABYLON.Vector3(6, 0.75, 3.1);
    this.applyMat(scene, c2, "c2Mat", 0.4, 0.6, 0.3);

    // Coffee table
    const table = BABYLON.MeshBuilder.CreateBox("coffeeTable", { width: 1.5, height: 0.08, depth: 0.8 }, scene);
    table.position = new BABYLON.Vector3(5, 0.55, 5);
    this.applyMat(scene, table, "tableMat", 0.4, 0.28, 0.15, 0.3);
    // Table legs
    for (const [x, z] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) {
      const leg = BABYLON.MeshBuilder.CreateCylinder("tl", { height: 0.5, diameter: 0.06 }, scene);
      leg.position = new BABYLON.Vector3(5 + x, 0.28, 5 + z);
      this.applyMat(scene, leg, "tlMat_" + x + z, 0.35, 0.22, 0.12);
    }

    // Bookshelf against east wall
    const shelf = BABYLON.MeshBuilder.CreateBox("bookshelf", { width: 0.4, height: 3, depth: 2 }, scene);
    shelf.position = new BABYLON.Vector3(9.5, 1.5, 2);
    this.applyMat(scene, shelf, "shelfMat", 0.45, 0.3, 0.18);
    // Books on shelf (colorful)
    const bookColors = [[0.8, 0.2, 0.2], [0.2, 0.5, 0.8], [0.9, 0.7, 0.1], [0.3, 0.7, 0.3]];
    bookColors.forEach((c, i) => {
      const book = BABYLON.MeshBuilder.CreateBox("book" + i, { width: 0.3, height: 0.25, depth: 0.4 }, scene);
      book.position = new BABYLON.Vector3(9.5, 0.5 + i * 0.75, 1.5 + (i % 2) * 0.5);
      this.applyMat(scene, book, "bookMat" + i, c[0], c[1], c[2]);
    });

    // Rug under coffee table
    const rug = BABYLON.MeshBuilder.CreateDisc("rug", { radius: 1.5, tessellation: 32 }, scene);
    rug.rotation.x = Math.PI / 2;
    rug.position = new BABYLON.Vector3(5, 0.02, 4.5);
    this.applyMat(scene, rug, "rugMat", 0.6, 0.25, 0.2, 0);
  }

  // ===== KITCHEN =====
  private buildKitchen(scene: BABYLON.Scene): void {
    // Kitchen counter — L-shaped along walls
    const counter1 = BABYLON.MeshBuilder.CreateBox("counter1", { width: 8, height: 1, depth: 0.8 }, scene);
    counter1.position = new BABYLON.Vector3(-6, 0.5, 9.3);
    this.applyMat(scene, counter1, "counterMat1", 0.75, 0.72, 0.68, 0.2);
    // Countertop (darker)
    const top1 = BABYLON.MeshBuilder.CreateBox("countertop1", { width: 8, height: 0.08, depth: 0.85 }, scene);
    top1.position = new BABYLON.Vector3(-6, 1.02, 9.3);
    this.applyMat(scene, top1, "topMat1", 0.25, 0.22, 0.2, 0.3);

    // Side counter
    const counter2 = BABYLON.MeshBuilder.CreateBox("counter2", { width: 0.8, height: 1, depth: 5 }, scene);
    counter2.position = new BABYLON.Vector3(-9.3, 0.5, 5.5);
    this.applyMat(scene, counter2, "counterMat2", 0.75, 0.72, 0.68, 0.2);
    const top2 = BABYLON.MeshBuilder.CreateBox("countertop2", { width: 0.85, height: 0.08, depth: 5 }, scene);
    top2.position = new BABYLON.Vector3(-9.3, 1.02, 5.5);
    this.applyMat(scene, top2, "topMat2", 0.25, 0.22, 0.2, 0.3);

    // Sink (cylinder in counter)
    const sink = BABYLON.MeshBuilder.CreateCylinder("sink", { height: 0.3, diameter: 0.6, tessellation: 16 }, scene);
    sink.position = new BABYLON.Vector3(-5, 1.05, 9.3);
    this.applyMat(scene, sink, "sinkMat", 0.7, 0.72, 0.75, 0.5);

    // Stove (with burners)
    const stove = BABYLON.MeshBuilder.CreateBox("stove", { width: 1, height: 0.08, depth: 0.8 }, scene);
    stove.position = new BABYLON.Vector3(-3, 1.02, 9.3);
    this.applyMat(scene, stove, "stoveMat", 0.15, 0.15, 0.18, 0.3);
    for (const [dx, dz] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) {
      const burner = BABYLON.MeshBuilder.CreateTorus("burner", { diameter: 0.2, thickness: 0.02 }, scene);
      burner.position = new BABYLON.Vector3(-3 + dx, 1.07, 9.3 + dz);
      this.applyMat(scene, burner, "burnerMat" + dx, 0.3, 0.3, 0.32, 0.2);
    }

    // Small dining table
    const dTable = BABYLON.MeshBuilder.CreateBox("dTable", { width: 1.8, height: 0.06, depth: 1 }, scene);
    dTable.position = new BABYLON.Vector3(-4, 0.85, 3.5);
    this.applyMat(scene, dTable, "dTableMat", 0.5, 0.35, 0.2, 0.2);
    // Table legs
    for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) {
      const leg = BABYLON.MeshBuilder.CreateCylinder("dtl" + x + z, { height: 0.8, diameter: 0.06 }, scene);
      leg.position = new BABYLON.Vector3(-4 + x, 0.42, 3.5 + z);
      this.applyMat(scene, leg, "dtlMat" + x + z, 0.45, 0.3, 0.18);
    }
    // Chairs
    for (const xOff of [-0.8, 0.8]) {
      const seat = BABYLON.MeshBuilder.CreateBox("chair" + xOff, { width: 0.5, height: 0.05, depth: 0.5 }, scene);
      seat.position = new BABYLON.Vector3(-4 + xOff, 0.55, 2.5);
      this.applyMat(scene, seat, "chairMat" + xOff, 0.55, 0.38, 0.22);
      const backr = BABYLON.MeshBuilder.CreateBox("chairB" + xOff, { width: 0.5, height: 0.6, depth: 0.05 }, scene);
      backr.position = new BABYLON.Vector3(-4 + xOff, 0.9, 2.25);
      this.applyMat(scene, backr, "chairBMat" + xOff, 0.5, 0.35, 0.2);
    }
  }

  // ===== BEDROOM =====
  private buildBedroom(scene: BABYLON.Scene): void {
    // Bed frame
    const bedFrame = BABYLON.MeshBuilder.CreateBox("bedFrame", { width: 2.2, height: 0.4, depth: 3 }, scene);
    bedFrame.position = new BABYLON.Vector3(-4, 0.2, -6);
    this.applyMat(scene, bedFrame, "bedFrameMat", 0.4, 0.28, 0.15, 0.1);
    // Mattress
    const mattress = BABYLON.MeshBuilder.CreateBox("mattress", { width: 2, height: 0.25, depth: 2.8 }, scene);
    mattress.position = new BABYLON.Vector3(-4, 0.52, -6);
    this.applyMat(scene, mattress, "mattressMat", 0.9, 0.88, 0.85, 0.05);
    // Pillow
    const pillow = BABYLON.MeshBuilder.CreateBox("pillow", { width: 0.8, height: 0.15, depth: 0.4 }, scene);
    pillow.position = new BABYLON.Vector3(-4, 0.72, -7.2);
    this.applyMat(scene, pillow, "pillowMat", 0.85, 0.85, 0.95);
    // Blanket (slightly draped)
    const blanket = BABYLON.MeshBuilder.CreateBox("blanket", { width: 1.9, height: 0.08, depth: 1.8 }, scene);
    blanket.position = new BABYLON.Vector3(-4, 0.68, -5.3);
    this.applyMat(scene, blanket, "blanketMat", 0.35, 0.3, 0.55, 0.05);
    // Headboard
    const headboard = BABYLON.MeshBuilder.CreateBox("headboard", { width: 2.2, height: 1.2, depth: 0.12 }, scene);
    headboard.position = new BABYLON.Vector3(-4, 1.0, -7.5);
    this.applyMat(scene, headboard, "headboardMat", 0.35, 0.22, 0.12);

    // Nightstand
    const nightstand = BABYLON.MeshBuilder.CreateBox("nightstand", { width: 0.5, height: 0.6, depth: 0.45 }, scene);
    nightstand.position = new BABYLON.Vector3(-2.5, 0.3, -7);
    this.applyMat(scene, nightstand, "nsMat", 0.5, 0.38, 0.25);
    // Lamp on nightstand
    const lampBase = BABYLON.MeshBuilder.CreateCylinder("lampBase", { height: 0.3, diameter: 0.2 }, scene);
    lampBase.position = new BABYLON.Vector3(-2.5, 0.75, -7);
    this.applyMat(scene, lampBase, "lampBaseMat", 0.6, 0.55, 0.45);
    const lampShade = BABYLON.MeshBuilder.CreateCylinder("lampShade",
      { height: 0.25, diameterTop: 0.35, diameterBottom: 0.15 }, scene);
    lampShade.position = new BABYLON.Vector3(-2.5, 1.0, -7);
    const lsMat = new BABYLON.StandardMaterial("lsMat", scene);
    lsMat.diffuseColor = new BABYLON.Color3(0.95, 0.9, 0.7);
    lsMat.emissiveColor = new BABYLON.Color3(0.4, 0.35, 0.2);
    lsMat.alpha = 0.85;
    lsMat.specularColor = BABYLON.Color3.Black();
    lampShade.material = lsMat;

    // Wardrobe
    const wardrobe = BABYLON.MeshBuilder.CreateBox("wardrobe", { width: 2, height: 3.5, depth: 0.8 }, scene);
    wardrobe.position = new BABYLON.Vector3(4, 1.75, -9);
    this.applyMat(scene, wardrobe, "wardrobeMat", 0.48, 0.35, 0.2);
    // Wardrobe handles
    for (const y of [1.5, 2.2]) {
      const h = BABYLON.MeshBuilder.CreateBox("wh" + y, { width: 0.05, height: 0.3, depth: 0.05 }, scene);
      h.position = new BABYLON.Vector3(4, y, -8.55);
      this.applyMat(scene, h, "whMat" + y, 0.7, 0.65, 0.5, 0.3);
    }

    // Study desk
    const desk = BABYLON.MeshBuilder.CreateBox("desk", { width: 1.5, height: 0.06, depth: 0.7 }, scene);
    desk.position = new BABYLON.Vector3(7, 0.85, -6);
    this.applyMat(scene, desk, "deskMat", 0.55, 0.42, 0.28, 0.15);
    for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) {
      const leg = BABYLON.MeshBuilder.CreateBox("dskl" + x + z, { width: 0.05, height: 0.85, depth: 0.05 }, scene);
      leg.position = new BABYLON.Vector3(7 + x, 0.42, -6 + z);
      this.applyMat(scene, leg, "dsklMat" + x + z, 0.5, 0.38, 0.25);
    }
  }

  // ===== ROOFTOP =====
  private buildRooftop(scene: BABYLON.Scene): void {
    const rm = new BABYLON.StandardMaterial("railMat", scene);
    rm.diffuseColor = new BABYLON.Color3(0.35, 0.35, 0.4);
    rm.specularColor = BABYLON.Color3.Black();
    const mkRail = (n: string, w: number, d: number, p: BABYLON.Vector3) => {
      const r = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: 1.2, depth: d }, scene);
      r.position = p; r.material = rm; r.checkCollisions = true;
    };
    mkRail("rN", 20, 0.15, new BABYLON.Vector3(0, 6.6, -10));
    mkRail("rS", 20, 0.15, new BABYLON.Vector3(0, 6.6, 10));
    mkRail("rE", 0.15, 20, new BABYLON.Vector3(10, 6.6, 0));
    mkRail("rW", 0.15, 20, new BABYLON.Vector3(-10, 6.6, 0));

    // Solar panel mounting frames + panels
    const sPos = [
      new BABYLON.Vector3(-4, 6.15, -3), new BABYLON.Vector3(1, 6.15, -3),
      new BABYLON.Vector3(6, 6.15, -3), new BABYLON.Vector3(-1.5, 6.15, 3),
    ];
    const sIds = ["solar_panel_1", "solar_panel_2", "solar_panel_3", "solar_panel_4"];

    sIds.forEach((id, i) => {
      const app = APPLIANCES.find(a => a.id === id);
      if (!app) return;

      // Mounting frame (metal stand)
      const frame = BABYLON.MeshBuilder.CreateBox(app.meshName + "_frame",
        { width: 3.2, height: 0.5, depth: 0.08 }, scene);
      frame.position = new BABYLON.Vector3(sPos[i].x, sPos[i].y, sPos[i].z - 0.9);
      frame.rotation.x = Math.PI / 4;
      this.applyMat(scene, frame, app.meshName + "_fMat", 0.45, 0.45, 0.5, 0.3);

      // Panel surface (clickable)
      const panel = BABYLON.MeshBuilder.CreateBox(app.meshName,
        { width: 3, height: 0.08, depth: 2 }, scene);
      panel.position = new BABYLON.Vector3(sPos[i].x, sPos[i].y + 0.5, sPos[i].z);
      panel.rotation.x = -Math.PI / 6;
      const pm = new BABYLON.StandardMaterial(app.meshName + "_pm", scene);
      pm.diffuseColor = new BABYLON.Color3(0.2, 0.25, 0.5);
      pm.alpha = 0.3;
      pm.specularColor = new BABYLON.Color3(0.3, 0.3, 0.4);
      panel.material = pm;

      // Grid lines on panel (visible when installed)
      const gridH = BABYLON.MeshBuilder.CreatePlane(app.meshName + "_grid",
        { width: 2.9, height: 1.9 }, scene);
      gridH.position = new BABYLON.Vector3(sPos[i].x, sPos[i].y + 0.55, sPos[i].z);
      gridH.rotation.x = Math.PI / 2 - Math.PI / 6;
      const gridMat = new BABYLON.StandardMaterial(app.meshName + "_gridMat", scene);
      gridMat.alpha = 0;
      gridMat.emissiveColor = new BABYLON.Color3(0.1, 0.2, 0.5);
      gridMat.specularColor = BABYLON.Color3.Black();
      gridH.material = gridMat;

      // Slot label
      this.createFloatingLabel(scene, `SLOT ${i + 1}`,
        new BABYLON.Vector3(sPos[i].x, sPos[i].y + 1.5, sPos[i].z), 0.5);

      scene.registerBeforeRender(() => {
        const isOn = useEnergyStore.getState().applianceStates[id];
        pm.alpha = isOn ? 1 : 0.3;
        pm.emissiveColor = isOn ? new BABYLON.Color3(0.05, 0.1, 0.35) : BABYLON.Color3.Black();
        pm.diffuseColor = isOn
          ? new BABYLON.Color3(0.08, 0.12, 0.35)
          : new BABYLON.Color3(0.2, 0.25, 0.5);
        gridMat.alpha = isOn ? 0.15 : 0;
      });
    });

    // Rooftop info sign
    this.createFloatingLabel(scene, "SOLAR ENERGY ZONE", new BABYLON.Vector3(0, 8.5, 0), 1);
    this.createFloatingLabel(scene, "Click panels to install!", new BABYLON.Vector3(0, 8, 0), 0.5);
  }

  // ===== BUILD APPLIANCES =====
  private buildAppliances(scene: BABYLON.Scene): void {
    // --- AC (wall-mounted unit with vents) ---
    const ac = this.mkBox(scene, "AC_Unit", 2.8, 0.7, 0.5, 0.92, 0.94, 0.96);
    ac.position = new BABYLON.Vector3(0, 4, -9.5);
    // AC vent slats
    for (let i = 0; i < 5; i++) {
      const slat = BABYLON.MeshBuilder.CreateBox("acSlat" + i, { width: 2.2, height: 0.02, depth: 0.15 }, scene);
      slat.position = new BABYLON.Vector3(0, 3.8 - i * 0.1, -9.22);
      slat.rotation.x = 0.2;
      this.applyMat(scene, slat, "acSlatMat" + i, 0.85, 0.87, 0.9, 0.1);
    }
    this.addApplianceLabel(scene, "A/C UNIT", new BABYLON.Vector3(0, 3.2, -9.3));

    // --- Fan (ceiling mount with blades) ---
    const fanHub = BABYLON.MeshBuilder.CreateCylinder("Fan_hub", { height: 0.2, diameter: 0.4 }, scene);
    fanHub.position = new BABYLON.Vector3(0, 4.95, -6);
    this.applyMat(scene, fanHub, "fanHubMat", 0.4, 0.38, 0.35, 0.2);
    const fanMesh = BABYLON.MeshBuilder.CreateCylinder("Fan", { height: 0.08, diameter: 0.3 }, scene);
    fanMesh.position = new BABYLON.Vector3(0, 4.85, -6);
    this.applyMat(scene, fanMesh, "fanMeshMat", 0.35, 0.32, 0.3);
    for (let i = 0; i < 4; i++) {
      const blade = BABYLON.MeshBuilder.CreateBox("fanBlade" + i,
        { width: 1.8, height: 0.04, depth: 0.28 }, scene);
      blade.rotation.y = (Math.PI / 2) * i;
      blade.parent = fanMesh;
      this.applyMat(scene, blade, "bladeMat" + i, 0.52, 0.45, 0.35);
    }

    // --- Bedroom lights (hanging pendants) ---
    const lightPositions = [
      { name: "Light_Bedroom_1", pos: new BABYLON.Vector3(-5, 4.3, -6) },
      { name: "Light_Bedroom_2", pos: new BABYLON.Vector3(0, 4.3, -4) },
      { name: "Light_Bedroom_3", pos: new BABYLON.Vector3(5, 4.3, -6) },
    ];
    lightPositions.forEach(({ name, pos }) => {
      // Wire
      const wire = BABYLON.MeshBuilder.CreateCylinder(name + "_wire", { height: 0.8, diameter: 0.02 }, scene);
      wire.position = new BABYLON.Vector3(pos.x, pos.y + 0.4, pos.z);
      this.applyMat(scene, wire, name + "_wireMat", 0.3, 0.3, 0.32);
      // Bulb
      const bulb = BABYLON.MeshBuilder.CreateSphere(name, { diameter: 0.35 }, scene);
      bulb.position = pos;
      const bulbMat = new BABYLON.StandardMaterial(name + "Mat", scene);
      bulbMat.diffuseColor = new BABYLON.Color3(1, 0.95, 0.7);
      bulbMat.emissiveColor = new BABYLON.Color3(0.9, 0.8, 0.4);
      bulbMat.specularColor = BABYLON.Color3.Black();
      bulb.material = bulbMat;
      // Point light
      const pl = new BABYLON.PointLight(name + "_pl", pos, scene);
      pl.intensity = 0.4;
      pl.diffuse = new BABYLON.Color3(1, 0.9, 0.6);
      pl.parent = bulb;
    });

    // --- Fridge (tall with visible handle and open-door indicator) ---
    const fridge = BABYLON.MeshBuilder.CreateBox("Fridge", { width: 1.3, height: 2.6, depth: 1 }, scene);
    fridge.position = new BABYLON.Vector3(-8.5, 1.3, 7);
    this.applyMat(scene, fridge, "FridgeMat", 0.93, 0.93, 0.94, 0.15);
    // Handle
    const fHandle = BABYLON.MeshBuilder.CreateBox("fHandle", { width: 0.06, height: 1.2, depth: 0.06 }, scene);
    fHandle.position = new BABYLON.Vector3(-7.8, 1.6, 7);
    this.applyMat(scene, fHandle, "fHandleMat", 0.5, 0.5, 0.52, 0.4);
    // Fridge line (separator)
    const fLine = BABYLON.MeshBuilder.CreateBox("fLine", { width: 1.25, height: 0.02, depth: 0.02 }, scene);
    fLine.position = new BABYLON.Vector3(-8.5, 1.8, 6.48);
    this.applyMat(scene, fLine, "fLineMat", 0.6, 0.6, 0.62);
    this.addApplianceLabel(scene, "FRIDGE", new BABYLON.Vector3(-8.5, 0, 6.2));

    // --- Microwave (on counter) ---
    const mw = BABYLON.MeshBuilder.CreateBox("Microwave", { width: 0.85, height: 0.5, depth: 0.5 }, scene);
    mw.position = new BABYLON.Vector3(-5, 1.5, 9.3);
    this.applyMat(scene, mw, "MicrowaveMat", 0.18, 0.18, 0.2, 0.15);
    const mwDoor = BABYLON.MeshBuilder.CreatePlane("mwDoor", { width: 0.5, height: 0.38 }, scene);
    mwDoor.position = new BABYLON.Vector3(-5, 1.5, 9.04);
    const mwDoorMat = new BABYLON.StandardMaterial("mwDoorMat", scene);
    mwDoorMat.diffuseColor = new BABYLON.Color3(0.25, 0.3, 0.25);
    mwDoorMat.alpha = 0.5;
    mwDoorMat.specularColor = BABYLON.Color3.Black();
    mwDoor.material = mwDoorMat;
    this.addApplianceLabel(scene, "MICROWAVE", new BABYLON.Vector3(-5, 1.0, 8.8));

    // --- TV (flat screen on stand) ---
    const tvStand = BABYLON.MeshBuilder.CreateBox("tvStand", { width: 1.5, height: 0.8, depth: 0.5 }, scene);
    tvStand.position = new BABYLON.Vector3(9, 0.4, 6);
    this.applyMat(scene, tvStand, "tvStandMat", 0.2, 0.18, 0.15, 0.1);
    const tv = BABYLON.MeshBuilder.CreateBox("TV", { width: 2.8, height: 1.6, depth: 0.12 }, scene);
    tv.position = new BABYLON.Vector3(9, 1.7, 6);
    this.applyMat(scene, tv, "TVMat", 0.04, 0.04, 0.06, 0.15);
    // Screen (glowing blue)
    const screen = BABYLON.MeshBuilder.CreatePlane("tvScreen", { width: 2.6, height: 1.4 }, scene);
    screen.position = new BABYLON.Vector3(9, 1.7, 5.93);
    const screenMat = new BABYLON.StandardMaterial("screenMat", scene);
    screenMat.diffuseColor = new BABYLON.Color3(0.15, 0.2, 0.35);
    screenMat.emissiveColor = new BABYLON.Color3(0.12, 0.18, 0.3);
    screenMat.specularColor = BABYLON.Color3.Black();
    screen.material = screenMat;
    this.addApplianceLabel(scene, "TELEVISION", new BABYLON.Vector3(9, 0, 5.5));

    // --- Living room lights (wall sconces) ---
    for (const [name, pos] of [
      ["Light_Living_1", new BABYLON.Vector3(3, 3.8, 8)] as const,
      ["Light_Living_2", new BABYLON.Vector3(8, 3.8, 3)] as const,
    ]) {
      const sconce = BABYLON.MeshBuilder.CreateSphere(name, { diameter: 0.3 }, scene);
      sconce.position = pos;
      const sMat = new BABYLON.StandardMaterial(name + "Mat", scene);
      sMat.diffuseColor = new BABYLON.Color3(1, 0.95, 0.7);
      sMat.emissiveColor = new BABYLON.Color3(0.9, 0.8, 0.4);
      sMat.specularColor = BABYLON.Color3.Black();
      sconce.material = sMat;
      const pl = new BABYLON.PointLight(name + "_pl", pos, scene);
      pl.intensity = 0.3; pl.diffuse = new BABYLON.Color3(1, 0.9, 0.6); pl.parent = sconce;
    }

    // --- Heater (radiator with visible fins) ---
    const heaterBase = BABYLON.MeshBuilder.CreateBox("Heater", { width: 1.4, height: 0.8, depth: 0.2 }, scene);
    heaterBase.position = new BABYLON.Vector3(3, 0.5, 1.5);
    const heaterMat = new BABYLON.StandardMaterial("HeaterMat", scene);
    heaterMat.diffuseColor = new BABYLON.Color3(0.88, 0.3, 0.1);
    heaterMat.emissiveColor = new BABYLON.Color3(0.6, 0.15, 0.05);
    heaterMat.specularColor = BABYLON.Color3.Black();
    heaterBase.material = heaterMat;
    // Radiator fins
    for (let i = 0; i < 6; i++) {
      const fin = BABYLON.MeshBuilder.CreateBox("hFin" + i,
        { width: 0.15, height: 0.7, depth: 0.15 }, scene);
      fin.position = new BABYLON.Vector3(2.5 + i * 0.2, 0.45, 1.5);
      this.applyMat(scene, fin, "finMat" + i, 0.85, 0.85, 0.86, 0.2);
    }
    this.addApplianceLabel(scene, "HEATER", new BABYLON.Vector3(3, -0.1, 1.2));

    // Set initial glow on all "on" appliances
    APPLIANCES.forEach(app => {
      if (!app.isOn || app.room === "rooftop") return;
      const mesh = scene.getMeshByName(app.meshName) as BABYLON.Mesh;
      if (mesh?.material instanceof BABYLON.StandardMaterial) {
        mesh.material.emissiveColor = new BABYLON.Color3(1, 0.5, 0);
      }
    });
  }

  // ===== HELPERS =====
  private mkBox(scene: BABYLON.Scene, n: string, w: number, h: number, d: number, r: number, g: number, b: number): BABYLON.Mesh {
    const m = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene);
    const mat = new BABYLON.StandardMaterial(n + "Mat", scene);
    mat.diffuseColor = new BABYLON.Color3(r, g, b);
    mat.specularColor = BABYLON.Color3.Black();
    m.material = mat;
    return m;
  }

  private mkWall(scene: BABYLON.Scene, n: string, w: number, h: number, d: number, p: BABYLON.Vector3, r: number, g: number, b: number) {
    const wall = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene);
    wall.position = p;
    this.applyMat(scene, wall, n + "Mat", r, g, b);
    wall.checkCollisions = true;
  }

  private applyMat(scene: BABYLON.Scene, mesh: BABYLON.Mesh, name: string, r: number, g: number, b: number, spec = 0) {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = new BABYLON.Color3(r, g, b);
    mat.specularColor = spec > 0 ? new BABYLON.Color3(spec, spec, spec) : BABYLON.Color3.Black();
    mesh.material = mat;
  }

  private addApplianceLabel(scene: BABYLON.Scene, text: string, pos: BABYLON.Vector3) {
    const p = BABYLON.MeshBuilder.CreatePlane("albl_" + text.replace(/\s/g, ""), { width: 2, height: 0.35 }, scene);
    p.position = pos;
    p.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const t = new BABYLON.DynamicTexture("at_" + text, { width: 256, height: 40 }, scene, false);
    t.drawText(text, null, 28, "bold 20px Outfit", "#FFFFFF", "transparent", true);
    const mt = new BABYLON.StandardMaterial("am_" + text, scene);
    mt.diffuseTexture = t;
    mt.emissiveColor = new BABYLON.Color3(0.6, 0.5, 0.3);
    mt.specularColor = BABYLON.Color3.Black();
    mt.useAlphaFromDiffuseTexture = true;
    p.material = mt;
  }

  private createWallSign(scene: BABYLON.Scene, text: string, pos: BABYLON.Vector3, rotY: number) {
    // Wall-mounted sign plaque
    const bg = BABYLON.MeshBuilder.CreateBox("wsb_" + text, { width: 2.5, height: 0.6, depth: 0.04 }, scene);
    bg.position = pos;
    bg.rotation.y = rotY;
    this.applyMat(scene, bg, "wsbM_" + text, 0.15, 0.12, 0.08, 0.1);
    const p = BABYLON.MeshBuilder.CreatePlane("ws_" + text, { width: 2.4, height: 0.5 }, scene);
    p.position = new BABYLON.Vector3(pos.x + (rotY > 0 ? -0.03 : rotY < 0 ? 0.03 : 0), pos.y, pos.z + (rotY === 0 ? 0.03 : 0));
    p.rotation.y = rotY;
    const t = new BABYLON.DynamicTexture("wst_" + text, { width: 300, height: 60 }, scene, false);
    t.drawText(text, null, 42, "bold 30px Outfit", "#FFD700", "transparent", true);
    const mt = new BABYLON.StandardMaterial("wsm_" + text, scene);
    mt.diffuseTexture = t;
    mt.emissiveColor = new BABYLON.Color3(0.5, 0.4, 0.1);
    mt.specularColor = BABYLON.Color3.Black();
    mt.useAlphaFromDiffuseTexture = true;
    p.material = mt;
  }

  private createFloatingLabel(scene: BABYLON.Scene, text: string, pos: BABYLON.Vector3, scale: number) {
    const p = BABYLON.MeshBuilder.CreatePlane("fl_" + text.replace(/\s/g, ""), { width: 4 * scale, height: 0.6 * scale }, scene);
    p.position = pos;
    p.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const t = new BABYLON.DynamicTexture("flt_" + text, { width: 512, height: 64 }, scene, false);
    t.drawText(text, null, 45, "bold 28px Outfit", "#FFF", "transparent", true);
    const mt = new BABYLON.StandardMaterial("flm_" + text, scene);
    mt.diffuseTexture = t;
    mt.emissiveColor = new BABYLON.Color3(0.5, 0.5, 0.6);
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
