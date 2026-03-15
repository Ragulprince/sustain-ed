import { Howl } from "howler";

type AmbientState = "clean" | "mild" | "moderate" | "severe";
type SFXName = "appliance_on" | "appliance_off" | "mission_complete";

export class AudioManager {
  private ambientSound: Howl | null = null;
  private currentAmbientState: AmbientState | null = null;
  private muted: boolean = false;

  playAmbient(state: AmbientState): void {
    if (state === this.currentAmbientState) return;
    this.currentAmbientState = state;

    // Fade out current
    if (this.ambientSound) {
      const old = this.ambientSound;
      old.fade(old.volume(), 0, 1000);
      setTimeout(() => old.stop(), 1000);
    }

    // Audio files not included — this is a stub
    // When audio files are added to public/assets/audio/, this will work
    const src =
      state === "clean"
        ? "/assets/audio/ambient_birds.mp3"
        : "/assets/audio/ambient_city.mp3";

    try {
      this.ambientSound = new Howl({
        src: [src],
        loop: true,
        volume: 0,
      });
      this.ambientSound.play();
      this.ambientSound.fade(0, this.muted ? 0 : 0.6, 1000);
    } catch (_) {
      // Audio files not available — fail silently
      console.warn(`Audio file not found: ${src}`);
    }
  }

  playSFX(name: SFXName): void {
    if (this.muted) return;
    try {
      new Howl({
        src: [`/assets/audio/${name}.mp3`],
        volume: 0.8,
      }).play();
    } catch (_) {
      // Audio files not available — fail silently
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.ambientSound) {
      this.ambientSound.volume(this.muted ? 0 : 0.6);
    }
    return this.muted;
  }

  dispose(): void {
    this.ambientSound?.stop();
    this.ambientSound = null;
  }
}
