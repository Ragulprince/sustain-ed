import * as BABYLON from "@babylonjs/core";
import { APPLIANCES } from "../data/appliances";
import { EnergySystem } from "./EnergySystem";
import { useGameStore } from "../state/gameStore";
import { useEnergyStore } from "../state/energyStore";

export class InteractionSystem {
  private scene: BABYLON.Scene;
  private energySystem: EnergySystem;
  private highlightLayer: BABYLON.HighlightLayer;
  private onLearningFact: ((fact: string) => void) | null = null;

  constructor(scene: BABYLON.Scene, energySystem: EnergySystem) {
    this.scene = scene;
    this.energySystem = energySystem;
    this.highlightLayer = new BABYLON.HighlightLayer("highlight", scene);
    this.setupPointerEvents();
  }

  setLearningFactCallback(cb: (fact: string) => void): void {
    this.onLearningFact = cb;
  }

  private setupPointerEvents(): void {
    this.scene.onPointerObservable.add((pointerInfo) => {
      switch (pointerInfo.type) {
        case BABYLON.PointerEventTypes.POINTERDOWN:
          this.handleClick();
          break;
        case BABYLON.PointerEventTypes.POINTERMOVE:
          this.handleHover();
          break;
      }
    });
  }

  private handleClick(): void {
    const pickResult = this.scene.pick(
      this.scene.pointerX,
      this.scene.pointerY
    );

    if (pickResult?.hit && pickResult.pickedMesh) {
      const meshName = pickResult.pickedMesh.name;
      const appliance = this.findApplianceByMesh(meshName);

      if (appliance && appliance.isInteractable) {
        this.energySystem.toggleAppliance(appliance.id);
        this.playInteractionEffect(pickResult.pickedMesh);

        // Update mesh glow
        const isNowOn = useEnergyStore.getState().applianceStates[appliance.id];
        this.setApplianceGlow(
          pickResult.pickedMesh as BABYLON.Mesh,
          isNowOn
        );

        // Show learning fact
        if (this.onLearningFact) {
          this.onLearningFact(appliance.learningFact);
        }
      }
    }
  }

  private handleHover(): void {
    const pickResult = this.scene.pick(
      this.scene.pointerX,
      this.scene.pointerY
    );

    this.highlightLayer.removeAllMeshes();

    if (pickResult?.hit && pickResult.pickedMesh) {
      const appliance = this.findApplianceByMesh(pickResult.pickedMesh.name);
      if (appliance) {
        this.highlightLayer.addMesh(
          pickResult.pickedMesh as BABYLON.Mesh,
          BABYLON.Color3.Yellow()
        );
        useGameStore.getState().setTooltip(appliance.tooltipText);
      } else {
        useGameStore.getState().setTooltip("");
      }
    } else {
      useGameStore.getState().setTooltip("");
    }
  }

  private findApplianceByMesh(meshName: string) {
    return APPLIANCES.find(
      (a) =>
        meshName === a.meshName ||
        meshName.startsWith(a.meshName + "_") ||
        meshName.includes(a.meshName)
    );
  }

  setApplianceGlow(mesh: BABYLON.Mesh, isOn: boolean): void {
    if (mesh.material && mesh.material instanceof BABYLON.StandardMaterial) {
      if (isOn) {
        mesh.material.emissiveColor = new BABYLON.Color3(1, 0.5, 0);
      } else {
        mesh.material.emissiveColor = BABYLON.Color3.Black();
      }
    }
  }

  private playInteractionEffect(mesh: BABYLON.AbstractMesh): void {
    const anim = new BABYLON.Animation(
      "pulse",
      "scaling",
      30,
      BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
    );
    const original = mesh.scaling.clone();
    anim.setKeys([
      { frame: 0, value: original },
      { frame: 5, value: original.scale(1.15) },
      { frame: 10, value: original },
    ]);
    mesh.animations = [anim];
    this.scene.beginAnimation(mesh, 0, 10);
  }

  dispose(): void {
    this.highlightLayer.dispose();
  }
}
