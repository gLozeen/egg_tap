import { Application, Assets, Container, Sprite } from "pixi.js";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";
import { Spine } from "@esotericsoftware/spine-pixi-v8";

export class PhaseMachine {
  private app?: Application;
  private way: number = 0;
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

      const egg = Spine.from({
        skeleton: "egg-skeleton",
        atlas: "egg-atlas",
        scale: 1.4,
      });

      egg.x = 500;
      egg.y = 500;

      console.log(egg.state.data.skeletonData.animations);

      egg.interactive = true;
      egg.cursor = "pointer";

      this.app.stage.addChild(egg);

      egg.on("pointerdown", () => {
        if (
          egg.state.getCurrent(0)!.animationLast >
          egg.state.getCurrent(0)!.animationEnd - 0.2
        ) {
          egg.state.setAnimation(
            0,
            this.way == 0 ? "step_left" : "step_right",
            false
          );
          this.way = this.way == 0 ? 1 : 0;
        }
      });
      egg.state.setAnimation(0, "start", false);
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
