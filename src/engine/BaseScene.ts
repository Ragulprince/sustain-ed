import * as BABYLON from "@babylonjs/core";

export abstract class BaseScene {
  public babylonScene: BABYLON.Scene;
  protected engine: BABYLON.Engine;

  constructor(engine: BABYLON.Engine) {
    this.engine = engine;
    this.babylonScene = new BABYLON.Scene(engine);
  }

  abstract initialize(canvas: HTMLCanvasElement): Promise<void>;

  dispose(): void {
    this.babylonScene.dispose();
  }
}
