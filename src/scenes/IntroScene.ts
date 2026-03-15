import * as BABYLON from "@babylonjs/core";
import { BaseScene } from "../engine/BaseScene";

export class IntroScene extends BaseScene {
  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    // Minimal scene — the React IntroOverlay handles the cinematic
    const camera = new BABYLON.FreeCamera(
      "introCamera",
      new BABYLON.Vector3(0, 5, -15),
      this.babylonScene
    );
    camera.setTarget(BABYLON.Vector3.Zero());

    // Dim ambient light
    const light = new BABYLON.HemisphericLight(
      "introLight",
      new BABYLON.Vector3(0, 1, 0),
      this.babylonScene
    );
    light.intensity = 0.3;

    // Dark sky
    this.babylonScene.clearColor = new BABYLON.Color4(0.02, 0.02, 0.05, 1);
  }
}
