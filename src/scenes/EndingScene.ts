import * as BABYLON from "@babylonjs/core";
import { BaseScene } from "../engine/BaseScene";

export class EndingScene extends BaseScene {
  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const scene = this.babylonScene;

    // Clear blue sky
    scene.clearColor = new BABYLON.Color4(0.53, 0.81, 0.92, 1);

    const camera = new BABYLON.ArcRotateCamera(
      "endCam", -Math.PI / 2, Math.PI / 3, 25, BABYLON.Vector3.Zero(), scene
    );
    camera.attachControl(canvas, true);

    // Bright sun
    const sun = new BABYLON.HemisphericLight("sun", new BABYLON.Vector3(0, 1, 0), scene);
    sun.intensity = 1.2;
    sun.diffuse = new BABYLON.Color3(1, 0.98, 0.9);

    // Green ground
    const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 50, height: 50 }, scene);
    const gm = new BABYLON.StandardMaterial("gm", scene);
    gm.diffuseColor = new BABYLON.Color3(0.25, 0.65, 0.2);
    gm.specularColor = BABYLON.Color3.Black();
    ground.material = gm;

    // Healthy trees
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const r = 10 + Math.random() * 5;
      this.createHealthyTree(scene, `tree_${i}`,
        new BABYLON.Vector3(Math.cos(angle) * r, 0, Math.sin(angle) * r)
      );
    }

    // House with solar panels
    const house = BABYLON.MeshBuilder.CreateBox("house", { width: 6, height: 4, depth: 5 }, scene);
    house.position.y = 2;
    const hm = new BABYLON.StandardMaterial("hm", scene);
    hm.diffuseColor = new BABYLON.Color3(0.85, 0.8, 0.65);
    hm.specularColor = BABYLON.Color3.Black();
    house.material = hm;

    // Solar panels on roof
    for (let i = 0; i < 4; i++) {
      const p = BABYLON.MeshBuilder.CreateBox(`sp_${i}`, { width: 1.2, height: 0.08, depth: 0.9 }, scene);
      p.position = new BABYLON.Vector3(-2 + i * 1.4, 4.3, 0);
      p.rotation.x = -Math.PI / 8;
      const pm = new BABYLON.StandardMaterial(`spm_${i}`, scene);
      pm.diffuseColor = new BABYLON.Color3(0.1, 0.15, 0.4);
      pm.emissiveColor = new BABYLON.Color3(0.05, 0.1, 0.25);
      pm.specularColor = new BABYLON.Color3(0.3, 0.3, 0.4);
      p.material = pm;
    }

    // Confetti particles
    const confetti = new BABYLON.ParticleSystem("confetti", 500, scene);
    const cTex = new BABYLON.DynamicTexture("cTex", 16, scene, false);
    const ctx = cTex.getContext();
    ctx.fillStyle = "#FFD700";
    ctx.fillRect(0, 0, 16, 16);
    cTex.update();
    confetti.particleTexture = cTex;
    confetti.emitter = new BABYLON.Vector3(0, 15, 0);
    confetti.minEmitBox = new BABYLON.Vector3(-15, 0, -15);
    confetti.maxEmitBox = new BABYLON.Vector3(15, 0, 15);
    confetti.minSize = 0.1;
    confetti.maxSize = 0.3;
    confetti.minLifeTime = 3;
    confetti.maxLifeTime = 6;
    confetti.emitRate = 80;
    confetti.gravity = new BABYLON.Vector3(0, -2, 0);
    confetti.direction1 = new BABYLON.Vector3(-2, -1, -2);
    confetti.direction2 = new BABYLON.Vector3(2, 1, 2);
    confetti.color1 = new BABYLON.Color4(0.1, 0.8, 0.2, 1);
    confetti.color2 = new BABYLON.Color4(1, 0.85, 0, 1);
    confetti.colorDead = new BABYLON.Color4(0.5, 0.5, 0.5, 0);
    confetti.start();

    // Rotate camera slowly
    scene.registerBeforeRender(() => {
      camera.alpha += 0.002;
    });
  }

  private createHealthyTree(scene: BABYLON.Scene, name: string, pos: BABYLON.Vector3): void {
    const trunk = BABYLON.MeshBuilder.CreateCylinder(name + "_t",
      { height: 2.5, diameterTop: 0.3, diameterBottom: 0.5 }, scene);
    trunk.position = new BABYLON.Vector3(pos.x, 1.25, pos.z);
    const tm = new BABYLON.StandardMaterial(name + "_tm", scene);
    tm.diffuseColor = new BABYLON.Color3(0.4, 0.25, 0.12);
    tm.specularColor = BABYLON.Color3.Black();
    trunk.material = tm;

    const foliage = BABYLON.MeshBuilder.CreateSphere(name + "_f",
      { diameter: 3.5, segments: 8 }, scene);
    foliage.position = new BABYLON.Vector3(pos.x, 3.8, pos.z);
    foliage.scaling = new BABYLON.Vector3(1, 0.8, 1);
    const fm = new BABYLON.StandardMaterial(name + "_fm", scene);
    fm.diffuseColor = new BABYLON.Color3(0.15, 0.6, 0.12);
    fm.specularColor = BABYLON.Color3.Black();
    foliage.material = fm;
  }
}
