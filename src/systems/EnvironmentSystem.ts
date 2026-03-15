import * as BABYLON from "@babylonjs/core";

export class EnvironmentSystem {
  private scene: BABYLON.Scene;
  private particleSystem: BABYLON.ParticleSystem;

  constructor(scene: BABYLON.Scene) {
    this.scene = scene;
    this.particleSystem = this.createPollutionParticles();

    // Set initial fog
    this.scene.fogMode = BABYLON.Scene.FOGMODE_EXP;
    this.scene.fogDensity = 0.001;
    this.scene.fogColor = new BABYLON.Color3(0.53, 0.81, 0.92);
  }

  updateForWattage(watts: number): void {
    const normalized = Math.min(Math.max(watts, 0) / 5000, 1); // 0 to 1

    // Sky color transition: blue → yellow → grey
    const cleanColor = new BABYLON.Color3(0.53, 0.81, 0.92); // #87CEEB
    const pollutedColor = new BABYLON.Color3(0.42, 0.36, 0.25); // #6B5B3E
    const skyColor = BABYLON.Color3.Lerp(cleanColor, pollutedColor, normalized);

    this.scene.clearColor = new BABYLON.Color4(
      skyColor.r,
      skyColor.g,
      skyColor.b,
      1
    );

    // Fog
    this.scene.fogDensity = 0.001 + normalized * 0.04;
    this.scene.fogColor = skyColor;

    // Pollution particles
    this.particleSystem.emitRate = Math.floor(normalized * 200);

    // Ambient light dimming
    const light = this.scene.getLightByName(
      "sun"
    ) as BABYLON.HemisphericLight | null;
    if (light) {
      light.intensity = 1.0 - normalized * 0.6;
    }
  }

  private createPollutionParticles(): BABYLON.ParticleSystem {
    const ps = new BABYLON.ParticleSystem("pollution", 2000, this.scene);

    // Create a procedural smoke texture
    const smokeTexture = new BABYLON.DynamicTexture(
      "smokeTex",
      64,
      this.scene,
      false
    );
    const ctx = smokeTexture.getContext();
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(180, 180, 180, 0.6)");
    gradient.addColorStop(0.5, "rgba(140, 140, 140, 0.3)");
    gradient.addColorStop(1, "rgba(100, 100, 100, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    smokeTexture.update();

    ps.particleTexture = smokeTexture;
    ps.emitter = new BABYLON.Vector3(0, 20, 0);
    ps.minEmitBox = new BABYLON.Vector3(-30, 0, -30);
    ps.maxEmitBox = new BABYLON.Vector3(30, 0, 30);
    ps.minSize = 0.5;
    ps.maxSize = 2.0;
    ps.minLifeTime = 5;
    ps.maxLifeTime = 10;
    ps.color1 = new BABYLON.Color4(0.5, 0.5, 0.5, 0.3);
    ps.color2 = new BABYLON.Color4(0.3, 0.3, 0.3, 0.0);
    ps.direction1 = new BABYLON.Vector3(-2, 1, -2);
    ps.direction2 = new BABYLON.Vector3(2, 2, 2);
    ps.gravity = new BABYLON.Vector3(0, -0.1, 0);
    ps.emitRate = 0;
    ps.start();
    return ps;
  }

  dispose(): void {
    this.particleSystem.dispose();
  }
}
