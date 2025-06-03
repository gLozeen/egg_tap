import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { gsap } from "gsap";
import { Application, BitmapText, Graphics } from "pixi.js";
import { eggStore } from "./eggStore";
import { text } from "stream/consumers";
import { finances } from "./finances";

export class WinModal {
  box: Graphics;
  background: Graphics;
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
    this.box.x = eggStore.egg!.x - 300;
    this.box.y = eggStore.egg!.y - 160;

    const winBox = Spine.from({
      skeleton: "winbox-skeleton",
      atlas: "winbox-atlas",
    });
    winBox.x = this.app!.screen.width / 2;
    winBox.y = this.box.y + this.box.height / 2;
    winBox.state.timeScale = 0.5;
    winBox.state.addAnimation(0, "in", false);
    winBox.zIndex = 8;

    console.log(this.box.width, this.box.x, eggStore.egg!.x);

    this.box.visible = false;
    this.app.stage.addChild(this.box, this.background, winBox);
  }

  set isVisible(isIt: boolean) {
    this.box.visible = isIt;
  }

  private removeAllChildren() {
    this.app.stage.removeChildAt(5);
    this.app.stage.removeChildAt(6);
    this.app.stage.removeChildAt(7);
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
    }, 5000);

    this.background.interactive = true;

    this.background.on("pointerdown", () => {
      clearTimeout(modalTimeout);
      closeModal();
      this.background.removeAllListeners("pointerdown");
      eggStore.egg!.interactive = true;
      eggStore.text!.text = finances.totalBet.toLocaleString("en-US");
    });
  }
}
