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

  setAnimations("info", "img/ui/info-btn");
  setAnimations("settings", "img/ui/settings-btn");
  setAnimations("buttonUp", "img/ui/bet-button");
  setAnimations("buttonDown", "img/ui/bet-button");
  setAnimations("autoplay", "img/ui/autospin-btn");
};
