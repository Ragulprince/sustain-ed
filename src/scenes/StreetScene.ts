import * as BABYLON from "@babylonjs/core";
import { BaseScene } from "../engine/BaseScene";
import { PlayerSystem } from "../systems/PlayerSystem";
import { EnvironmentSystem } from "../systems/EnvironmentSystem";
import { useEnergyStore } from "../state/energyStore";
import { useGameStore } from "../state/gameStore";

export class StreetScene extends BaseScene {
  private playerSystem: PlayerSystem | null = null;
  private environmentSystem: EnvironmentSystem | null = null;
  private doorMesh: BABYLON.Mesh | null = null;
  public onEnterHouse: (() => void) | null = null;

  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const scene = this.babylonScene;

    // Enable collisions
    scene.collisionsEnabled = true;
    scene.gravity = new BABYLON.Vector3(0, -0.5, 0);

    // === LIGHTING ===
    const sun = new BABYLON.HemisphericLight(
      "sun",
      new BABYLON.Vector3(0.3, 1, 0.2),
      scene
    );
    sun.intensity = 0.9;
    sun.diffuse = new BABYLON.Color3(1, 0.95, 0.85);
    sun.groundColor = new BABYLON.Color3(0.3, 0.35, 0.4);

    const dirLight = new BABYLON.DirectionalLight(
      "dir",
      new BABYLON.Vector3(-1, -2, 1),
      scene
    );
    dirLight.intensity = 0.5;

    // === GROUND ===
    const ground = BABYLON.MeshBuilder.CreateGround(
      "ground",
      { width: 80, height: 80 },
      scene
    );
    const groundMat = new BABYLON.StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new BABYLON.Color3(0.35, 0.55, 0.25);
    groundMat.specularColor = BABYLON.Color3.Black();
    ground.material = groundMat;
    ground.checkCollisions = true;

    // === ROAD ===
    const road = BABYLON.MeshBuilder.CreateGround(
      "road",
      { width: 8, height: 60 },
      scene
    );
    road.position.y = 0.02;
    const roadMat = new BABYLON.StandardMaterial("roadMat", scene);
    roadMat.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.35);
    roadMat.specularColor = BABYLON.Color3.Black();
    road.material = roadMat;

    // Road markings
    const marking = BABYLON.MeshBuilder.CreateGround(
      "marking",
      { width: 0.3, height: 2 },
      scene
    );
    const markingMat = new BABYLON.StandardMaterial("markingMat", scene);
    markingMat.diffuseColor = new BABYLON.Color3(0.9, 0.85, 0.2);
    markingMat.specularColor = BABYLON.Color3.Black();
    marking.material = markingMat;
    marking.position.y = 0.03;

    for (let z = -25; z <= 25; z += 5) {
      const m = marking.clone("marking_" + z);
      m.position.z = z;
    }
    marking.dispose();

    // === SIDEWALKS ===
    const createSidewalk = (name: string, x: number) => {
      const sw = BABYLON.MeshBuilder.CreateBox(
        name,
        { width: 3, height: 0.15, depth: 60 },
        scene
      );
      sw.position = new BABYLON.Vector3(x, 0.075, 0);
      const swMat = new BABYLON.StandardMaterial(name + "Mat", scene);
      swMat.diffuseColor = new BABYLON.Color3(0.7, 0.68, 0.65);
      swMat.specularColor = BABYLON.Color3.Black();
      sw.material = swMat;
      sw.checkCollisions = true;
    };
    createSidewalk("sidewalkL", -5.5);
    createSidewalk("sidewalkR", 5.5);

    // === HOUSES ===
    this.createHouse(scene, "house1", new BABYLON.Vector3(15, 0, 15), 0.7, 0.45, 0.35);
    this.createHouse(scene, "house2", new BABYLON.Vector3(15, 0, 0), 0.75, 0.5, 0.4);
    this.createHouse(scene, "house3", new BABYLON.Vector3(15, 0, -15), 0.55, 0.42, 0.38);
    this.createHouse(scene, "house_left1", new BABYLON.Vector3(-15, 0, 10), 0.65, 0.4, 0.35);

    // Kai's house (main) — at the end of the street with a door
    this.createMainHouse(scene);

    // === COMMUNITY CENTER ===
    const cc = BABYLON.MeshBuilder.CreateBox(
      "community",
      { width: 10, height: 5, depth: 8 },
      scene
    );
    cc.position = new BABYLON.Vector3(-18, 2.5, -10);
    const ccMat = new BABYLON.StandardMaterial("ccMat", scene);
    ccMat.diffuseColor = new BABYLON.Color3(0.72, 0.68, 0.6);
    ccMat.specularColor = BABYLON.Color3.Black();
    cc.material = ccMat;
    cc.checkCollisions = true;

    const ccRoof = BABYLON.MeshBuilder.CreateBox(
      "ccRoof",
      { width: 11, height: 0.5, depth: 9 },
      scene
    );
    ccRoof.position = new BABYLON.Vector3(-18, 5.25, -10);
    const ccRoofMat = new BABYLON.StandardMaterial("ccRoofMat", scene);
    ccRoofMat.diffuseColor = new BABYLON.Color3(0.5, 0.3, 0.2);
    ccRoofMat.specularColor = BABYLON.Color3.Black();
    ccRoof.material = ccRoofMat;

    // === TREES ===
    const treePositions = [
      new BABYLON.Vector3(-8, 0, 18),
      new BABYLON.Vector3(-9, 0, 5),
      new BABYLON.Vector3(-8, 0, -8),
      new BABYLON.Vector3(9, 0, 20),
      new BABYLON.Vector3(10, 0, 7),
      new BABYLON.Vector3(-20, 0, 15),
      new BABYLON.Vector3(20, 0, -5),
    ];
    treePositions.forEach((pos, i) => {
      this.createTree(scene, `tree_${i}`, pos);
    });

    // === PARK with dying tree ===
    const parkGround = BABYLON.MeshBuilder.CreateDisc(
      "park",
      { radius: 5 },
      scene
    );
    parkGround.rotation.x = Math.PI / 2;
    parkGround.position = new BABYLON.Vector3(-15, 0.02, 18);
    const parkMat = new BABYLON.StandardMaterial("parkMat", scene);
    parkMat.diffuseColor = new BABYLON.Color3(0.4, 0.5, 0.25);
    parkMat.specularColor = BABYLON.Color3.Black();
    parkGround.material = parkMat;

    // Dying tree in park
    this.createTree(scene, "dying_tree", new BABYLON.Vector3(-15, 0, 18), true);

    // === LAMP POSTS ===
    for (let z = -20; z <= 20; z += 10) {
      this.createLampPost(scene, `lamp_${z}`, new BABYLON.Vector3(4.8, 0, z));
    }

    // === PLAYER ===
    this.playerSystem = new PlayerSystem(scene, canvas);
    this.playerSystem.setPosition(new BABYLON.Vector3(0, 1.7, -20));
    this.playerSystem.setTarget(new BABYLON.Vector3(0, 1.7, 0));

    // === ENVIRONMENT ===
    this.environmentSystem = new EnvironmentSystem(scene);

    // Listen for energy changes
    scene.registerBeforeRender(() => {
      const watts = useEnergyStore.getState().currentWatts;
      this.environmentSystem?.updateForWattage(watts);
    });

    // === DOOR INTERACTION ===
    scene.registerBeforeRender(() => {
      if (this.doorMesh && this.playerSystem) {
        const cam = this.playerSystem.getCamera();
        const dist = BABYLON.Vector3.Distance(cam.position, this.doorMesh.position);
        if (dist < 3 && this.onEnterHouse) {
          useGameStore.getState().setTooltip("Press E to enter the house");
        }
      }
    });

    // E key to enter house
    scene.actionManager = new BABYLON.ActionManager(scene);
    scene.actionManager.registerAction(
      new BABYLON.ExecuteCodeAction(
        {
          trigger: BABYLON.ActionManager.OnKeyUpTrigger,
          parameter: "e",
        },
        () => {
          if (this.doorMesh && this.playerSystem) {
            const cam = this.playerSystem.getCamera();
            const dist = BABYLON.Vector3.Distance(
              cam.position,
              this.doorMesh.position
            );
            if (dist < 4 && this.onEnterHouse) {
              this.onEnterHouse();
            }
          }
        }
      )
    );
  }

  private createHouse(
    scene: BABYLON.Scene,
    name: string,
    position: BABYLON.Vector3,
    r: number,
    g: number,
    b: number
  ): void {
    // House body
    const body = BABYLON.MeshBuilder.CreateBox(
      name + "_body",
      { width: 6, height: 4, depth: 5 },
      scene
    );
    body.position = new BABYLON.Vector3(position.x, 2, position.z);
    const bodyMat = new BABYLON.StandardMaterial(name + "_bodyMat", scene);
    bodyMat.diffuseColor = new BABYLON.Color3(r, g, b);
    bodyMat.specularColor = BABYLON.Color3.Black();
    body.material = bodyMat;
    body.checkCollisions = true;

    // Roof
    const roof = BABYLON.MeshBuilder.CreateBox(
      name + "_roof",
      { width: 7, height: 0.6, depth: 6 },
      scene
    );
    roof.position = new BABYLON.Vector3(position.x, 4.3, position.z);
    const roofMat = new BABYLON.StandardMaterial(name + "_roofMat", scene);
    roofMat.diffuseColor = new BABYLON.Color3(0.45, 0.25, 0.15);
    roofMat.specularColor = BABYLON.Color3.Black();
    roof.material = roofMat;

    // Windows
    for (const zOff of [-1.2, 1.2]) {
      const win = BABYLON.MeshBuilder.CreatePlane(
        name + "_win_" + zOff,
        { width: 1, height: 1.2 },
        scene
      );
      win.position = new BABYLON.Vector3(
        position.x - 3.01,
        2.3,
        position.z + zOff
      );
      win.rotation.y = Math.PI / 2;
      const winMat = new BABYLON.StandardMaterial(name + "_winMat", scene);
      winMat.diffuseColor = new BABYLON.Color3(0.6, 0.8, 0.95);
      winMat.emissiveColor = new BABYLON.Color3(0.15, 0.2, 0.3);
      winMat.specularColor = BABYLON.Color3.Black();
      winMat.alpha = 0.7;
      win.material = winMat;
    }
  }

  private createMainHouse(scene: BABYLON.Scene): void {
    // Main house body — larger
    const body = BABYLON.MeshBuilder.CreateBox(
      "mainHouse_body",
      { width: 8, height: 5, depth: 7 },
      scene
    );
    body.position = new BABYLON.Vector3(0, 2.5, 25);
    const bodyMat = new BABYLON.StandardMaterial("mainHouseMat", scene);
    bodyMat.diffuseColor = new BABYLON.Color3(0.82, 0.75, 0.6);
    bodyMat.specularColor = BABYLON.Color3.Black();
    body.material = bodyMat;
    body.checkCollisions = true;

    // Roof
    const roof = BABYLON.MeshBuilder.CreateBox(
      "mainHouse_roof",
      { width: 9, height: 0.7, depth: 8 },
      scene
    );
    roof.position = new BABYLON.Vector3(0, 5.35, 25);
    const roofMat = new BABYLON.StandardMaterial("mainRoofMat", scene);
    roofMat.diffuseColor = new BABYLON.Color3(0.5, 0.28, 0.15);
    roofMat.specularColor = BABYLON.Color3.Black();
    roof.material = roofMat;

    // Door
    this.doorMesh = BABYLON.MeshBuilder.CreateBox(
      "mainHouse_door",
      { width: 1.5, height: 2.5, depth: 0.15 },
      scene
    );
    this.doorMesh.position = new BABYLON.Vector3(0, 1.25, 21.43);
    const doorMat = new BABYLON.StandardMaterial("doorMat", scene);
    doorMat.diffuseColor = new BABYLON.Color3(0.4, 0.22, 0.1);
    doorMat.emissiveColor = new BABYLON.Color3(0.1, 0.05, 0.02);
    doorMat.specularColor = BABYLON.Color3.Black();
    this.doorMesh.material = doorMat;

    // Glowing windows (lights on)
    for (const xOff of [-2.5, 2.5]) {
      const win = BABYLON.MeshBuilder.CreatePlane(
        "mainWin_" + xOff,
        { width: 1.8, height: 1.5 },
        scene
      );
      win.position = new BABYLON.Vector3(xOff, 3, 21.49);
      const winMat = new BABYLON.StandardMaterial("mainWinMat" + xOff, scene);
      winMat.diffuseColor = new BABYLON.Color3(1, 0.85, 0.4);
      winMat.emissiveColor = new BABYLON.Color3(0.6, 0.4, 0.1);
      winMat.specularColor = BABYLON.Color3.Black();
      winMat.alpha = 0.75;
      win.material = winMat;
    }

    // Sign
    const sign = BABYLON.MeshBuilder.CreatePlane(
      "houseSign",
      { width: 3, height: 0.5 },
      scene
    );
    sign.position = new BABYLON.Vector3(0, 4.8, 21.4);

    const signTex = new BABYLON.DynamicTexture(
      "signTex",
      { width: 300, height: 50 },
      scene
    );
    signTex.drawText(
      "KAI'S HOUSE",
      15,
      35,
      "bold 24px Outfit",
      "#FFD700",
      "transparent",
      true
    );
    const signMat = new BABYLON.StandardMaterial("signMat", scene);
    signMat.diffuseTexture = signTex;
    signMat.emissiveColor = new BABYLON.Color3(0.3, 0.25, 0);
    signMat.specularColor = BABYLON.Color3.Black();
    sign.material = signMat;
  }

  private createTree(
    scene: BABYLON.Scene,
    name: string,
    position: BABYLON.Vector3,
    dying: boolean = false
  ): void {
    // Trunk
    const trunk = BABYLON.MeshBuilder.CreateCylinder(
      name + "_trunk",
      { height: 2, diameterTop: 0.3, diameterBottom: 0.5 },
      scene
    );
    trunk.position = new BABYLON.Vector3(position.x, 1, position.z);
    const trunkMat = new BABYLON.StandardMaterial(name + "_trunkMat", scene);
    trunkMat.diffuseColor = new BABYLON.Color3(0.4, 0.25, 0.12);
    trunkMat.specularColor = BABYLON.Color3.Black();
    trunk.material = trunkMat;

    // Foliage
    const foliage = BABYLON.MeshBuilder.CreateSphere(
      name + "_foliage",
      { diameter: 3, segments: 8 },
      scene
    );
    foliage.position = new BABYLON.Vector3(position.x, 3.2, position.z);
    foliage.scaling = new BABYLON.Vector3(1, 0.8, 1);
    const foliageMat = new BABYLON.StandardMaterial(
      name + "_foliageMat",
      scene
    );

    if (dying) {
      foliageMat.diffuseColor = new BABYLON.Color3(0.5, 0.4, 0.2);
      foliage.scaling = new BABYLON.Vector3(0.7, 0.5, 0.7);
    } else {
      foliageMat.diffuseColor = new BABYLON.Color3(0.2, 0.55, 0.15);
    }
    foliageMat.specularColor = BABYLON.Color3.Black();
    foliage.material = foliageMat;
  }

  private createLampPost(
    scene: BABYLON.Scene,
    name: string,
    position: BABYLON.Vector3
  ): void {
    const pole = BABYLON.MeshBuilder.CreateCylinder(
      name + "_pole",
      { height: 5, diameter: 0.15 },
      scene
    );
    pole.position = new BABYLON.Vector3(position.x, 2.5, position.z);
    const poleMat = new BABYLON.StandardMaterial(name + "_poleMat", scene);
    poleMat.diffuseColor = new BABYLON.Color3(0.25, 0.25, 0.28);
    poleMat.specularColor = BABYLON.Color3.Black();
    pole.material = poleMat;

    const lamp = BABYLON.MeshBuilder.CreateSphere(
      name + "_lamp",
      { diameter: 0.6 },
      scene
    );
    lamp.position = new BABYLON.Vector3(position.x, 5.2, position.z);
    const lampMat = new BABYLON.StandardMaterial(name + "_lampMat", scene);
    lampMat.diffuseColor = new BABYLON.Color3(1, 0.9, 0.5);
    lampMat.emissiveColor = new BABYLON.Color3(0.8, 0.7, 0.3);
    lampMat.specularColor = BABYLON.Color3.Black();
    lamp.material = lampMat;
  }

  dispose(): void {
    this.playerSystem?.dispose();
    this.environmentSystem?.dispose();
    super.dispose();
  }
}
