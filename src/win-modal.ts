import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { gsap } from "gsap";
import { Application, BitmapText, Container, Graphics } from "pixi.js";

export class WinModal {
  modal: Container;
  box: Graphics;
  background: Graphics;
  app: Application;
  constructor(app: Application) {
    this.app = app;

    this.modal = new Container();
    this.modal.width = app.screen.width;
    this.modal.height = app.screen.height;
    this.modal.zIndex = 10;

    this.background = new Graphics();
    this.background
      .rect(0, 0, app.screen.width, app.screen.height)
      .fill({ color: 0x000000, alpha: 0.7 });
    this.background.eventMode = "static";

    this.box = new Graphics();
    this.box.roundRect(0, 0, 600, 300, 20).fill(0x808080);

    // this.box.addChild(
    //   new Graphics()
    //     .rect(this.box.width / 2 - 0.5, 0, 1, this.box.height)
    //     .fill(0xff0000)
    // );

    console.log(this.app.screen.width, this.app.screen.height);

    const winBox = Spine.from({
      skeleton: "winbox-skeleton",
      atlas: "winbox-atlas",
    });

    winBox.x = this.app!.screen.width / 2;

    winBox.state.timeScale = 0.5;

    winBox.state.addAnimation(0, "in", false);

    console.log(this.modal.children);

    this.modal.addChild(this.box, winBox);

    this.box.x = this.app.screen.width / 2 - 600;
    this.box.y = 485;

    console.log("sex", this.modal.width, this.modal.height);

    this.modal.visible = false;
    this.app.stage.addChild(this.modal);
    this.app.stage.addChild(this.background);
  }

  set isVisible(isIt: boolean) {
    this.modal.visible = isIt;
  }

  async show(text: string): Promise<void> {
    const textContainer = new BitmapText({
      text: text,
      style: {
        fontFamily: "winbox",
        fontSize: 35,
      },
    });
    textContainer.anchor.set(0.5);
    textContainer.x = this.box.width / 2;
    textContainer.y = this.box.height / 2;

    this.box.addChild(textContainer);

    gsap.set(this.modal, {
      alpha: 0,
    });
    gsap.set(this.box, {
      scale: 0.8,
    });
    this.isVisible = true;

    gsap.to(this.modal, {
      alpha: 1,
      duration: 0.5,
      ease: "power1.out",
    });
  }
}
