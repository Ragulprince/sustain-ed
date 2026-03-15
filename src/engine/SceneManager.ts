import * as BABYLON from "@babylonjs/core";
import { BaseScene } from "./BaseScene";

export class SceneManager {
  private engine: BABYLON.Engine;
  private canvas: HTMLCanvasElement;
  private currentSceneInstance: BaseScene | null = null;
  private renderLoopFn: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
    });

    window.addEventListener("resize", () => {
      this.engine.resize();
    });
  }

  getEngine(): BABYLON.Engine {
    return this.engine;
  }

  getCurrentScene(): BABYLON.Scene | null {
    return this.currentSceneInstance?.babylonScene ?? null;
  }

  async loadScene(
    SceneClass: new (engine: BABYLON.Engine) => BaseScene
  ): Promise<BaseScene> {
    // Stop existing render loop
    if (this.renderLoopFn) {
      this.engine.stopRenderLoop(this.renderLoopFn);
      this.renderLoopFn = null;
    }

    // Dispose old scene
    if (this.currentSceneInstance) {
      this.currentSceneInstance.dispose();
    }

    // Create and initialize new scene
    const sceneInstance = new SceneClass(this.engine);
    await sceneInstance.initialize(this.canvas);
    this.currentSceneInstance = sceneInstance;

    // Start render loop
    this.renderLoopFn = () => {
      sceneInstance.babylonScene.render();
    };
    this.engine.runRenderLoop(this.renderLoopFn);

    return sceneInstance;
  }

  dispose(): void {
    if (this.renderLoopFn) {
      this.engine.stopRenderLoop(this.renderLoopFn);
    }
    if (this.currentSceneInstance) {
      this.currentSceneInstance.dispose();
    }
    this.engine.dispose();
  }
}
