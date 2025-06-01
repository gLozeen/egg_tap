import { Application, Assets, BitmapFont, BitmapText } from "pixi.js";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";
import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { EggController } from "./egg";

export class PhaseMachine {
  private app?: Application;
  private N: number = Math.floor(Math.random() * (85 - 5) + 5);
  private tap_count: number = 0;
  private phases: Record<Phase, PhaseHandler> = {
    load: async () => {
      await Assets.init({ manifest: manifest });
      await Assets.loadBundle([
        "egg",
        "egg_effects",
        "egg_end_effect",
        "egg_way",
        "thunderbolt",
        "fonts",
      ]);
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

      //@ts-ignore
      globalThis.__PIXI_APP__ = this.app;

      const egg_end = Spine.from({
        skeleton: "egg_end_effect-skeleton",
        atlas: "egg_end_effect-atlas",
        scale: 1.4,
      });
      const egg_way = Spine.from({
        skeleton: "egg_way-skeleton",
        atlas: "egg_way-atlas",
        scale: 1,
      });
      const thunderbolt = Spine.from({
        skeleton: "thunderbolt-skeleton",
        atlas: "thunderbolt-atlas",
        scale: 1,
      });

      const egg = new EggController();

      console.log(this.N);

      this.app.stage.addChild(egg.egg);

      this.app.stage.addChild(egg.egg_effects);

 const text = new BitmapText({
     text: '10,000.00',
     style: {
        fontFamily: 'Gold', // the name of the font in the fnt file
        fontSize: 24,
        align: 'center',
     }
 })

      text.x = 100;
      text.y = 100;

      this.app.stage.addChild(text);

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
