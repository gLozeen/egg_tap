import { Application, Assets, BitmapText, Sprite, Texture } from "pixi.js";
import { Phase, PhaseHandler } from "./types";
import { manifest } from "./assets";
import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { globalStore } from "./globalStore";
import { finances } from "./finances";
import { WinModal } from "./win-modal";
import { eventBus, EVENTS } from "./ui";
import { autorun, IReactionDisposer, makeAutoObservable, reaction } from "mobx";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function once<T>(
  observableGetter: () => T,
  effect: (newValue: T, oldValue: T | undefined) => void,
  options?: { fireImmediately?: boolean },
): IReactionDisposer {
  let disposer: IReactionDisposer;
  disposer = reaction(
    observableGetter,
    (newValue, oldValue) => {
      effect(newValue, oldValue);
      disposer(); // Dispose after first run
    },
    options,
  );
  return disposer;
}

export class PhaseMachine {
  private app?: Application;
  private N: number = 0;
  private autoplayActive: boolean = false;
  private backgroundMusic: HTMLAudioElement = new Audio(
    "sounds/Ph_main_game_ambient_1.wav",
  );
  private phases: Record<Phase, PhaseHandler> = {
    load: async () => {
      await Assets.init({ manifest: manifest });
      await Assets.loadBundle(["animations", "fonts", "images", "ui"]);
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

      this.backgroundMusic.loop = true;
      document.addEventListener(
        "click",
        () => {
          this.backgroundMusic.play();
        },
        { once: true },
      );

      try {
        this.backgroundMusic.volume = parseFloat(
          window.localStorage.getItem("musicVolume")!,
        );
      } catch (err) {
        console.log(err);
        this.backgroundMusic.volume = 0.5;
      }

      eventBus.emit(EVENTS.UI_INIT, {
        app: this.app,
        gameInfo: "you need to tap an egg many times to win!",
        settingOptions: [
          {
            type: "slider",
            label: "Volume",
            value: this.getMusicVolume(),
            eventName: "volume_change",
          },
        ],
      });

      eventBus.on("volume_change", (message) => {
        this.setMusicVolume(message.volume);
      });

      let wasActive = false;

      eventBus.on(EVENTS.autoplay, () => {
        this.setAutoplayActive(this.autoplayActive ? false : true);
        wasActive = this.autoplayActive;
      });

      eventBus.on(EVENTS.backgroundInactive, () => {
        this.setAutoplayActive(wasActive);
      });

      eventBus.on(EVENTS.buttonUp, () => {
        finances.setBetAmount(finances.betAmount + 1);
      });
      eventBus.on(EVENTS.buttonDown, () => {
        finances.setBetAmount(finances.betAmount - 1);
      });

      const background = new Sprite(Texture.from("maingame_bg"));

      background.anchor.set(0.5);
      background.x = this.app.screen.width / 2;
      background.y = this.app.screen.height / 2;
      this.app.stage.addChild(background);

      autorun(() => {
        document.getElementById("balanceAmount")!.innerText =
          finances.balance.toString();
        document.getElementById("betAmount")!.innerText =
          finances.betAmount.toString();
      });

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

      egg.x = this.app.screen.width / 2;
      egg.y = this.app.screen.height / 1.65;
      egg_effects.x = egg.x;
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

      const text = new BitmapText({
        text: 0,
        style: {
          fontFamily: "Gold",
          fontSize: 24,
        },
      });

      text.anchor.set(0.5);

      text.x = egg.x;
      text.y = 200;

      this.app.stage.addChild(egg);

      this.app.stage.addChild(egg_effects);

      this.app.stage.addChild(text);

      globalStore.setStore(egg, egg_effects, text);

      return "idle";
    },
    idle: async () => {
      return new Promise<string>(async (resolve) => {
        if (this.N == 0) this.N = Math.floor(Math.random() * (85 - 5) + 5);
        console.log("Tap amount:", this.N);

        const disposer = once(
          () => this.autoplayActive,
          () => resolve("tap"),
        );

        if (this.autoplayActive) {
          await sleep(100);
        } else {
          await new Promise<void>((resolve) => {
            globalStore.egg?.on("pointerdown", () => {
              globalStore.egg?.removeListener("pointerdown");
              resolve();
            });
          });
        }

        disposer();

        resolve("tap");
      });
    },
    tap: async () => {
      let isSuper = globalStore.tapCount >= 60 ? true : false;
      if (globalStore.egg && globalStore.egg_effects && globalStore.text) {
        if (
          globalStore.egg.state.getCurrent(0)!.animationLast + 0.8 <
          globalStore.egg.state.getCurrent(0)!.animationEnd
        ) {
          globalStore.egg.state.timeScale = 3;
        } else {
          globalStore.egg.state.timeScale = 2;
        }

        globalStore.egg.state.setAnimation(
          0,
          isSuper
            ? globalStore.side == 0
              ? "two_step_left"
              : "two_step_right"
            : globalStore.side == 0
              ? "step_left"
              : "step_right",
          false,
        );

        if (
          globalStore.egg_effects.state.getCurrent(0)?.animationLast !=
          globalStore.egg_effects.state.getCurrent(0)!.animationEnd
        ) {
          globalStore.egg_effects.state.timeScale = 3;
        } else {
          globalStore.egg_effects.state.timeScale = 1.5;
        }
        if (globalStore.tapCount >= 30)
          globalStore.egg_effects.state.setAnimation(
            0,
            globalStore.side == 0 ? "two_step_left" : "two_step_right",
            false,
          );

        globalStore.side = globalStore.side == 0 ? 1 : 0;

        globalStore.tapCount++;

        finances.tapHandler();

        globalStore.text.text = globalStore.tapCount;
      }

      return "win";
    },
    win: async () => {
      if (globalStore.tapCount == this.N) {
        this.N = 0;
        globalStore.tapCount = 0;
        const win = finances.winHandler();
        globalStore.egg!.interactive = false;
        console.log(win);
        this.setAutoplayActive(false);

        eventBus.emit(EVENTS.backgroundActive, {
          alpha: 0.5,
          duration: 0.5,
          ease: "power1.in",
        });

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
          winmodal.show(win);
        }, 1450);
      }
      return "idle";
    },
  } as const;

  constructor() {
    makeAutoObservable(this);

    this.execute("load");
  }

  async execute(phase: Phase) {
    console.groupEnd();
    console.group(`Phase {${phase}}`);
    const nextPhase: Phase = await this.phases[phase]();
    this.execute(nextPhase);
  }

  setAutoplayActive(value: boolean) {
    this.autoplayActive = value;
  }
  setMusicVolume(value: number) {
    try {
      window.localStorage.setItem("musicVolume", value.toString());
      this.backgroundMusic.volume = value;
    } catch (err: any) {
      console.log(err);
      this.backgroundMusic.volume = value;
    }
  }
  getMusicVolume() {
    try {
      if (isNaN(parseFloat(window.localStorage.getItem("musicVolume")!)))
        throw "No local storage";
      return parseFloat(window.localStorage.getItem("musicVolume")!);
    } catch (err) {
      console.log(err);
      return this.backgroundMusic.volume;
    }
  }
}
