import gsap from "gsap";
import { Application, BitmapText, EventEmitter, Graphics } from "pixi.js";

export enum EVENTS {
  info = "btnInfoClick",
  settings = "btnSettingsClick",
  buttonUp = "btnButtonUpClick",
  buttonDown = "btnButtonDownClick",
  autoplay = "btnAutoplayClick",
}

export const eventBus = new EventEmitter<EVENTS>();

const setAnimations = (id: string, newSrc: string) => {
  const element = document.getElementById(id)! as HTMLImageElement;
  const tlHover = gsap.timeline({ paused: true });
  const tlDown = gsap.timeline({ paused: true });
  const oldSrc = element.src;
  tlHover.to(element, {
    scale: 1.1,
    duration: 0.3,
    ease: "power2.inOut",
  });
  tlDown.to(element, {
    scale: 1,
    duration: 0.3,
    ease: "power2.in",
  });

  element.addEventListener("mouseenter", () => {
    tlHover.play();
    element.src = newSrc + "-h.webp";
  });
  element.addEventListener("mouseleave", () => {
    tlHover.reverse();
    element.src = oldSrc;
  });
  element.addEventListener("mousedown", () => {
    tlDown.play();
    element.src = newSrc + "-p.webp";
    eventBus!.emit(EVENTS[id as keyof typeof EVENTS], { message: element });
  });
  element.addEventListener("mouseup", () => {
    tlDown.reverse();
    element.src = newSrc + "-h.webp";
  });
};

export const setupUI = (app: Application, gameInfo: string) => {
  console.log(app.screen.width);

  document.getElementById("uiContainer")!.style.width =
    app.screen.width - app.screen.width * 0.02 + "px";

  eventBus.on(EVENTS.info, (message: HTMLElement) => {
    const found = app.stage.children.find(
      (child) => child.label == "info background"
    );
    if (found) {
      gsap.to(found, {
        alpha: 0,
        duration: 0.5,
        ease: "power1.in",
        onComplete: () => {
          app.stage.removeChild(found);
        },
      });
    } else {
      const background = new Graphics();
      background
        .rect(0, 0, app.screen.width, app.screen.height)
        .fill({ color: 0x000000, alpha: 1 });
      background.eventMode = "static";
      background.alpha = 0;

      const textContainer = new BitmapText({
        text: gameInfo,
        style: {
          fontFamily: "Arial",
          fontSize: 35,
        },
      });
      textContainer.x = background.width / 2;
      textContainer.y = background.height / 2;
      textContainer.anchor.set(0.5);
      textContainer.label = "info text";

      background.label = "info background";
      background.addChild(textContainer);
      app.stage.addChild(background);
      gsap.to(background, { alpha: 1, duration: 0.5, ease: "power1.out" });
    }
  });
  setAnimations("info", "img/ui/info-btn");
  setAnimations("settings", "img/ui/settings-btn");
  setAnimations("buttonUp", "img/ui/bet-button");
  setAnimations("buttonDown", "img/ui/bet-button");
  setAnimations("autoplay", "img/ui/autospin-btn");
};
