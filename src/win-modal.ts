import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { gsap } from "gsap";
import { Application, BitmapText, Graphics } from "pixi.js";
import { globalStore } from "./globalStore";
import { finances } from "./finances";
import { eventBus, EVENTS } from "./ui";

export class WinModal {
  box: Graphics;
  background: Graphics;
  winBox: Spine;
  app: Application;
  constructor(app: Application) {
    this.app = app;

    this.background = new Graphics();
    this.background
      .rect(0, 0, app.screen.width, app.screen.height)
      .fill({ color: 0x000000, alpha: 0.7 });
    this.background.eventMode = "static";

    this.box = new Graphics();
    this.box.roundRect(0, 0, 600, 300, 20).fill(0x808080);
    this.box.zIndex = 9;
    this.box.x = globalStore.egg!.x - 300;
    this.box.y = globalStore.egg!.y - 160;

    this.winBox = Spine.from({
      skeleton: "winbox-skeleton",
      atlas: "winbox-atlas",
    });
    this.winBox.x = this.app!.screen.width / 2;
    this.winBox.y = this.box.y + this.box.height / 2;
    this.winBox.state.timeScale = 0.5;
    this.winBox.state.addAnimation(0, "in", false);
    this.winBox.zIndex = 8;

    console.log(this.box.width, this.box.x, globalStore.egg!.x);

    this.box.visible = false;
    this.app.stage.addChild(this.box, this.background, this.winBox);
  }

  set isVisible(isIt: boolean) {
    this.box.visible = isIt;
  }

  private removeAllChildren() {
    this.app.stage.removeChild(this.box);
    this.app.stage.removeChild(this.background);
    this.app.stage.removeChild(globalStore.egg_effects!);
    this.app.stage.removeChild(this.winBox);
  }

  async show(betAmount: number): Promise<void> {
    const textContainer = new BitmapText({
      text: 0,
      style: {
        fontFamily: "winbox",
        fontSize: 35,
      },
    });

    textContainer.anchor.set(0.5);
    textContainer.x = this.box.width / 2;
    textContainer.y = this.box.height / 2;

    let currentText = { val: 0 };

    this.box.addChild(textContainer);

    gsap.set(this.box, {
      alpha: 0,
    });
    gsap.set(this.background, {
      alpha: 0,
    });

    gsap.to(currentText, {
      val: betAmount,
      duration: 1,
      ease: "power1.out",
      onUpdate: () => {
        textContainer.text = Math.floor(currentText.val).toString();
      },
    });

    gsap.set(textContainer.scale, { x: 0.8, y: 0.8 });
    this.isVisible = true;

    eventBus.emit(EVENTS.backgroundActive, {
      alpha: 0.5,
      duration: 0.5,
      ease: "power1.in",
    });

    gsap.to(textContainer.scale, {
      x: 1,
      y: 1,
      duration: 1,
      ease: "back.out",
    });

    gsap.to(this.box, {
      alpha: 1,
      duration: 0.5,
      ease: "power1.out",
    });
    gsap.to(this.background, {
      alpha: 1,
      duration: 0.5,
      ease: "power1.out",
    });

    const closeModal = () => {
      this.background.visible = false;

      console.log(this.app.stage.children);
      gsap.to(textContainer.scale, {
        x: 0.8,
        y: 0.8,
        duration: 0.5,
        ease: "back.in",
      });
      gsap.to(this.box, {
        alpha: 0,
        duration: 0.5,
        ease: "power1.in",
        onComplete: () => {
          eventBus.emit(EVENTS.backgroundInactive, {
            alpha: 1,
            duration: 0.3,
            ease: "power1.in",
          });
          this.removeAllChildren();
        },
      });
      gsap.to(this.background, {
        alpha: 0,
        duration: 0.5,
        ease: "power1.in",
      });
    };

    const modalTimeout = setTimeout(() => {
      closeModal();
      this.background.removeAllListeners("pointerdown");
      globalStore.egg!.interactive = true;
      globalStore.text!.text = finances.totalBet.toLocaleString("en-US");
    }, 5000);

    this.background.interactive = true;

    this.background.on("pointerdown", () => {
      clearTimeout(modalTimeout);
      closeModal();
      globalStore.egg!.interactive = true;
      globalStore.text!.text = finances.totalBet.toLocaleString("en-US");
    });
  }
}
