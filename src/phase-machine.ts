import { Application, Assets, Container, Sprite } from "pixi.js";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";

export class PhaseMachine {
  private app?: Application;
  private phases: Record<Phase, PhaseHandler> = {
    load: async () => {
      await Assets.init({ manifest: manifest });
      await Assets.loadBundle(["main"]);
      return "init";
    },
    init: async () => {
      this.app = new Application();

      await this.app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundAlpha: 0,
        antialias: true,
        view: document.getElementById("pixiCanvas")! as HTMLCanvasElement,
      });

      return "idle";
    },
    idle: async () => {
      return "win";
    },
  } as const;

  constructor() {
    this.execute("load");
  }

  async execute(phase: Phase) {
    console.groupEnd();
    console.group(`Phase {${phase}}`);
    const nextPhase: Phase = await this.phases[phase]();
    if (nextPhase == "win") return NaN;
    this.execute(nextPhase);
  }
}
