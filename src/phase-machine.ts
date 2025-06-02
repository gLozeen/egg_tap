import {
  Application,
  Assets,
  BitmapFont,
  BitmapText,
  Sprite,
  Texture,
} from "pixi.js";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";
import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { EggStore } from "./eggStore";
import { Finances } from "./finances";
import { WinModal } from "./win-modal";
import { SmartContainer } from "./lib/gameRenderer";

export class PhaseMachine {
  private app?: Application;
  private N: number = 0;
  private finances: Finances = new Finances();
  private eggStore: EggStore = new EggStore();
  private phases: Record<Phase, PhaseHandler> = {
    load: async () => {
      await Assets.init({ manifest: manifest });
      await Assets.loadBundle(["animations", "fonts", "images"]);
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

      this.app.stage = new SmartContainer({
        landscapeData: {
          align: "center",
        },
        portraitData: {
          align: "center",
        },
        visible: true,
      });

      this.app.stage.width = window.innerWidth;
      this.app.stage.height = window.innerHeight;

      const background = new Sprite(Texture.from("maingame_bg"));
      background.anchor.set(0.5);
      // background.x = this.app.screen.width / 2;
      // background.y = this.app.screen.height / 2;
      this.app.stage.addChild(background);

      //@ts-ignore
      globalThis.__PIXI_APP__ = this.app;

      const egg = Spine.from({
        skeleton: "egg-skeleton",
        atlas: "egg-atlas",
        scale: 2,
      });

      const egg_effects = Spine.from({
        skeleton: "egg_effects-skeleton",
        atlas: "egg_effects-atlas",
        scale: 1.42,
      });

      egg_effects.state.setAnimation(0, "hold", false);
      egg.state.setAnimation(0, "start", false);

      // egg.x = this.app.screen.width / 2;
      egg.y = this.app.screen.height / 1.65;
      // egg_effects.x = egg.x;
      egg_effects.y = egg.y;
      egg.interactive = true;
      egg.cursor = "pointer";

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

      const text = new BitmapText({
        text: 0,
        style: {
          fontFamily: "Gold",
          fontSize: 24,
        },
      });

      text.anchor.set(0.5);

      text.x = egg.x;
      text.y = 800;

      this.app.stage.addChild(egg);

      this.app.stage.addChild(egg_effects);

      this.app.stage.addChild(text);

      this.eggStore.setStore(egg, egg_effects, text);

      return "idle";
    },
    idle: async () => {
      if (this.N == 0) this.N = Math.floor(Math.random() * (85 - 5) + 5);
      console.log(this.N);

      await new Promise<void>((resolve) => {
        this.eggStore.egg?.on("pointerdown", () => {
          this.eggStore.egg?.removeListener("pointerdown");
          resolve();
        });
      });
      return "tap";
    },
    tap: async () => {
      let isSuper = this.eggStore.tapCount >= 60 ? true : false;
      if (
        this.eggStore.egg &&
        this.eggStore.egg_effects &&
        this.eggStore.text
      ) {
        if (
          this.eggStore.egg.state.getCurrent(0)!.animationLast + 0.8 <
          this.eggStore.egg.state.getCurrent(0)!.animationEnd
        ) {
          this.eggStore.egg.state.timeScale = 3;
        } else {
          this.eggStore.egg.state.timeScale = 2;
        }

        this.eggStore.egg.state.setAnimation(
          0,
          isSuper
            ? this.eggStore.side == 0
              ? "two_step_left"
              : "two_step_right"
            : this.eggStore.side == 0
            ? "step_left"
            : "step_right",
          false
        );

        if (
          this.eggStore.egg_effects.state.getCurrent(0)?.animationLast !=
          this.eggStore.egg_effects.state.getCurrent(0)!.animationEnd
        ) {
          this.eggStore.egg_effects.state.timeScale = 3;
        } else {
          this.eggStore.egg_effects.state.timeScale = 1.5;
        }
        if (this.eggStore.tapCount >= 30)
          this.eggStore.egg_effects.state.setAnimation(
            0,
            this.eggStore.side == 0 ? "two_step_left" : "two_step_right",
            false
          );

        this.eggStore.side = this.eggStore.side == 0 ? 1 : 0;

        this.eggStore.tapCount++;

        this.finances.tapHandler();

        this.eggStore.text.text =
          this.finances.totalBet.toLocaleString("en-US");
      }

      return "win";
    },
    win: async () => {
      if (this.eggStore.tapCount > 0) {
        this.N = 0;
        this.eggStore.tapCount = 0;
        this.finances.winHandler();
        this.eggStore.egg!.interactive = false;

        const winEffect = Spine.from({
          skeleton: "animation_phoenix_cash-skeleton",
          atlas: "animation_phoenix_cash-atlas",
        });

        winEffect.x = this.app!.screen.width / 2;

        this.app!.stage.addChild(winEffect);

        winEffect.state.addAnimation(0, "in", false);

        console.log(winEffect.skeleton.data.animations);
        setTimeout(() => {
          const winmodal = new WinModal(this.app!);
          winmodal.show("69");
        }, 1450);
      }
      return "idle";
    },
  } as const;

  constructor() {
    this.execute("load");
  }

  async execute(phase: Phase) {
    console.groupEnd();
    console.group(`Phase {${phase}}`);
    const nextPhase: Phase = await this.phases[phase]();
    this.execute(nextPhase);
  }
}
