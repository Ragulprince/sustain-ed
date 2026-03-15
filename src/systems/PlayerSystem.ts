import * as BABYLON from "@babylonjs/core";
import { useGameStore } from "../state/gameStore";

export class PlayerSystem {
  private camera: BABYLON.UniversalCamera;
  private scene: BABYLON.Scene;
  private speed: number = 0.12;
  private runMultiplier: number = 2.0;
  private keydownHandler: (e: KeyboardEvent) => void;
  private keyupHandler: (e: KeyboardEvent) => void;

  constructor(scene: BABYLON.Scene, canvas: HTMLCanvasElement) {
    this.scene = scene;

    // First-person camera
    this.camera = new BABYLON.UniversalCamera(
      "player",
      new BABYLON.Vector3(0, 1.7, -10),
      scene
    );
    this.camera.setTarget(new BABYLON.Vector3(0, 1.7, 0));
    this.camera.attachControl(canvas, true);

    // WASD bindings
    this.camera.keysUp = [87]; // W
    this.camera.keysDown = [83]; // S
    this.camera.keysLeft = [65]; // A
    this.camera.keysRight = [68]; // D
    this.camera.speed = this.speed;
    this.camera.minZ = 0.1;
    this.camera.angularSensibility = 3000;

    // Add gravity-like behavior with ellipsoid collision
    this.camera.checkCollisions = true;
    this.camera.applyGravity = true;
    this.camera.ellipsoid = new BABYLON.Vector3(0.5, 0.85, 0.5);

    // Shift to run
    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === "Shift")
        this.camera.speed = this.speed * this.runMultiplier;
    };
    this.keyupHandler = (e: KeyboardEvent) => {
      if (e.key === "Shift") this.camera.speed = this.speed;
    };

    window.addEventListener("keydown", this.keydownHandler);
    window.addEventListener("keyup", this.keyupHandler);

    // Sync position to store every frame
    scene.registerAfterRender(() => {
      useGameStore.getState().setPlayerPosition({
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
      });
    });
  }

  getCamera(): BABYLON.UniversalCamera {
    return this.camera;
  }

  setPosition(pos: BABYLON.Vector3): void {
    this.camera.position = pos;
  }

  setTarget(target: BABYLON.Vector3): void {
    this.camera.setTarget(target);
  }

  dispose(): void {
    window.removeEventListener("keydown", this.keydownHandler);
    window.removeEventListener("keyup", this.keyupHandler);
  }
}
