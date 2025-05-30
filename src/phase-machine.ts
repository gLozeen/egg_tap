import { Application, Assets, Container, Sprite } from "pixi.js";
import { WinModal } from "./win-modal";
import { WheelContainer } from "./wheel-container";
import { randomIntFromInterval} from "./utils";

import i18next from "i18next";
import { DISCOUNTS, PIES } from "./config";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";

export class PhaseMachine {
  private app?: Application;
  private winModal?: WinModal;
  private phases: Record<Phase, PhaseHandler> = {
    load: async () => {
      await Assets.init({ manifest: manifest });
      await Assets.loadBundle(["main"]);
      return "init";
    },
    init: async () => {
      this.winModal = new WinModal();
      this.app = new Application();

      await this.app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundAlpha: 0,
        antialias: true,
        view: document.getElementById("pixiCanvas")! as HTMLCanvasElement,
      });

      const wheelContainer = new WheelContainer();
      wheelContainer.x = this.app.renderer.width / 2;
      wheelContainer.y = this.app.renderer.height / 2;
      this.app.stage.addChild(wheelContainer);

      const arrow = new Sprite(Assets.cache.get("Arrow"));
      arrow.x = this.app.renderer.width / 2;
      arrow.y = this.app.renderer.height / 2 - 310;
      arrow.scale.set(0.2, -0.2);
      arrow.anchor.set(0.5);
      this.app.stage.addChild(arrow);
      return "idle";
    },
    idle: async () => {
      const button = document.getElementById("spin-button")!;
      button.style.visibility = "visible";

      await new Promise<void>((resolve) => {
        const onClick = () => {
          button.removeEventListener("pointerdown", onClick);
          resolve();
        };

        button.addEventListener("pointerdown", onClick);
      });

      return "spin";
    },
    spin: async () => {
      document.getElementById("spin-button")!.style.visibility = "hidden";
      const wheelContainer = this.app!.stage.getChildByLabel(
        "WheelContainer"
      )! as WheelContainer;
      console.log(wheelContainer);
      await wheelContainer.spin(randomIntFromInterval(1, 12));
      console.log(`Wheel Rotation: ${wheelContainer?.rotation}`);
      return "win";
    },
    win: async () => {
      const wheelContainer = this.app!.stage.getChildByLabel(
        "WheelContainer"
      )! as WheelContainer;
      await this.winModal!.show(
        i18next.t(`${PIES[(wheelContainer.prevWinIndex - 1) % PIES.length]}`, {
          discount:
            DISCOUNTS[(wheelContainer.prevWinIndex - 1) % DISCOUNTS.length],
        })
      );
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
