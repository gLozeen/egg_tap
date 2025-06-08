import gsap from "gsap";
import {
  Application,
  BitmapText,
  Container,
  ContainerChild,
  EventEmitter,
  Graphics,
  Sprite,
  Texture,
} from "pixi.js";
import { c } from "vite/dist/node/moduleRunnerTransport.d-DJ_mE5sf";

function find(container: Container, toFind: string) {
  return container.children.find((child) => child.label == toFind);
}

export const ui_bundle = {
  name: "ui",
  assets: [
    {
      alias: "bar_bg",
      src: "/img/ui/bar-bg.webp",
    },
    {
      alias: "bar_fill",
      src: "/img/ui/bar-fill.webp",
    },
    {
      alias: "bar_cap",
      src: "/img/ui/bar-cap.webp",
    },
    {
      alias: "bar_cap_h",
      src: "/img/ui/bar-cap-h.webp",
    },
    {
      alias: "check_box",
      src: "img/ui/check-box.webp",
    },
    {
      alias: "check_box_p",
      src: "img/ui/check-box-p.webp",
    },
    {
      alias: "check_box_h",
      src: "img/ui/check-box-h.webp",
    },
    {
      alias: "check",
      src: "img/ui/check.webp",
    },
  ],
};
export enum EVENTS {
  info = "btnInfoClick",
  settings = "btnSettingsClick",
  buttonUp = "btnButtonUpClick",
  buttonDown = "btnButtonDownClick",
  autoplay = "btnAutoplayClick",
  backgroundActive = "backgroundActive",
  backgroundInactive = "backgroundInactive",
  UI_INIT = "UI_INIT",
}

type settingOptions = {
  type: "check" | "slider";
  label: string;
  eventName: string;
  audio: HTMLAudioElement;
};

type setupUiOptions = {
  app: Application;
  gameInfo: string;
  settingOptions: [settingOptions];
};

export const eventBus = new EventEmitter<string, EVENTS>();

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

const setSettings = (
  container: Container,
  settingOptions: [settingOptions],
  mainX: number
) => {
  const gap = 20;
  const padding = 150;
  const height =
    (container.height - padding * 2 - gap * (settingOptions.length - 1)) /
    settingOptions.length;
  const width = container.width - padding * 2;

  let currentHeight = 0;
  settingOptions.map((option: settingOptions) => {
    const element = new Container();
    element.label = option.type + "_" + option.label;

    if (option.type == "check") {
      const checkBack = new Sprite(Texture.from("check_box"));
      element.interactive = true;

      element.on("pointerenter", () => {
        checkBack.texture = Texture.from("check_box_h");
      });
      element.on("pointerleave", () => {
        checkBack.texture = Texture.from("check_box");
      });
      element.on("pointerdown", () => {
        const found = find(checkBack, "check icon");
        console.log(found);
        if (found) {
          gsap.to(found, {
            alpha: 0,
            duration: 0.3,
            ease: "power1.out",
            onComplete: () => {
              checkBack.removeChild(found);
            },
          });
        } else {
          const checkIcon = new Sprite(Texture.from("check"));
          checkIcon.label = "check icon";
          checkIcon.alpha = 0;
          checkIcon.width = checkBack.width - 15;
          checkIcon.height = checkBack.height - 15;
          checkIcon.x = checkBack.width / 2 - checkIcon.width / 2;
          checkIcon.anchor.set(0, 0.5);

          gsap.to(checkIcon, { alpha: 1, duration: 0.3, ease: "power1.in" });
          checkBack.addChild(checkIcon);
          eventBus.emit(option.eventName);
        }
      });
      const label = new BitmapText({
        text: option.label,
        style: { fontFamily: "Arial", fontSize: 35 },
      });
      label.x = checkBack.x + 50;
      label.y = checkBack.y;

      element.addChild(checkBack, label);

      label.anchor.set(0, 0.5);
      checkBack.anchor.set(0, 0.5);

      element.x = mainX;
      element.y = padding + gap + currentHeight;
      element.alpha = 0;
      gsap.to(element, { alpha: 1, duration: 0.5, ease: "power1.out" });

      container.addChild(element);
      currentHeight += element.height + gap;
    }
  });
};

eventBus.on(EVENTS.UI_INIT, (options: setupUiOptions) => {
  console.log(options.app.screen.width);

  document.getElementById("uiContainer")!.style.width =
    options.app.screen.width - options.app.screen.width * 0.02 + "px";

  eventBus.on(
    EVENTS.backgroundActive,
    (message: { alpha: string; duration: number; ease: string }) => {
      const container = document.getElementById("uiContainer")!;
      console.log(container);
      container.style.pointerEvents = "none";
      gsap.to(container, message);
    }
  );
  eventBus.on(
    EVENTS.backgroundInactive,
    (message: { alpha: string; duration: number; ease: string }) => {
      const container = document.getElementById("uiContainer")!;
      console.log(container);
      container.style.pointerEvents = "all";
      gsap.to(container, message);
    }
  );

  eventBus.on(EVENTS.info, (message: HTMLElement) => {
    const found = options.app.stage.children.find(
      (child) => child.label == "info background"
    );
    if (found) {
      gsap.to(found, {
        alpha: 0,
        duration: 0.5,
        ease: "power1.in",
        onComplete: () => {
          options.app.stage.removeChild(found);
        },
      });
    } else {
      const background = new Graphics();
      background
        .rect(0, 0, options.app.screen.width, options.app.screen.height)
        .fill({ color: 0x828282, alpha: 1 });
      background.eventMode = "static";
      background.alpha = 0;

      const textContainer = new BitmapText({
        text: options.gameInfo,
        style: {
          fontFamily: "Arial",
          fontSize: 35,
        },
      });
      textContainer.x = background.width / 2;
      textContainer.y = background.height / 2;
      textContainer.anchor.set(0.5);
      textContainer.label = "info main_text";
      const labelContainer = new BitmapText({
        text: "Informations",
        style: {
          fontFamily: "Arial",
          fontSize: 80,
        },
      });
      labelContainer.x = background.width / 2;
      labelContainer.y = 100;
      labelContainer.anchor.set(0.5);

      background.label = "info background";
      background.addChild(textContainer);
      background.addChild(labelContainer);
      options.app.stage.addChild(background);
      gsap.to(background, { alpha: 1, duration: 0.5, ease: "power1.out" });
    }
  });

  eventBus.on(EVENTS.settings, (message: HTMLElement) => {
    const found = options.app.stage.children.find(
      (child) => child.label == "setting background"
    );
    if (found) {
      gsap.to(found, {
        alpha: 0,
        duration: 0.5,
        ease: "power1.in",
        onComplete: () => {
          options.app.stage.removeChild(found);
        },
      });
    } else {
      const background = new Graphics();
      background
        .rect(0, 0, options.app.screen.width, options.app.screen.height)
        .fill({ color: 0x828282, alpha: 1 });
      background.eventMode = "static";
      background.alpha = 0;
      background.label = "setting background";
      const labelContainer = new BitmapText({
        text: "Settings",
        style: {
          fontFamily: "Arial",
          fontSize: 80,
        },
      });
      labelContainer.x = background.width / 2;
      labelContainer.y = 100;
      labelContainer.anchor.set(0.5);

      background.addChild(labelContainer);
      options.app.stage.addChild(background);

      setSettings(
        background,
        options.settingOptions,
        labelContainer.x - labelContainer.width / 2
      );
      gsap.to(background, {
        alpha: 1,
        duration: 0.5,
        ease: "power1.out",
      });
    }
  });

  setAnimations("info", "img/ui/info-btn");
  setAnimations("settings", "img/ui/settings-btn");
  setAnimations("buttonUp", "img/ui/bet-button");
  setAnimations("buttonDown", "img/ui/bet-button");
  setAnimations("autoplay", "img/ui/autospin-btn");
});
