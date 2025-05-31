import { Spine } from "@esotericsoftware/spine-pixi-v8";

export class EggController {
  way: number = 0;
  tapCount = 0;
  egg = Spine.from({
    skeleton: "egg-skeleton",
    atlas: "egg-atlas",
    scale: 1.4,
  });

  egg_effects = Spine.from({
    skeleton: "egg_effects-skeleton",
    atlas: "egg_effects-atlas",
    scale: 1,
  });
  constructor() {
    this.egg.x = 500;
    this.egg.y = 500;

    this.egg_effects.x = 500;
    this.egg_effects.y = 500;

    this.egg.interactive = true;
    this.egg.cursor = "pointer";

    this.egg_effects.state.setAnimation(0, "hold", false);

    this.egg.on("pointerdown", () => {
      let isSuper = this.tapCount >= 60 ? true : false;

      if (
        this.egg.state.getCurrent(0)!.animationLast + 0.8 <
        this.egg.state.getCurrent(0)!.animationEnd
      ) {
        this.egg.state.timeScale = 3;
      } else {
        this.egg.state.timeScale = 2;
      }

      this.egg.state.setAnimation(
        0,
        isSuper
          ? this.way == 0
            ? "two_step_left"
            : "two_step_right"
          : this.way == 0
          ? "step_left"
          : "step_right",
        false
      );

      if (
        this.egg_effects.state.getCurrent(0)?.animationLast !=
        this.egg_effects.state.getCurrent(0)!.animationEnd
      ) {
        this.egg_effects.state.timeScale = 3;
      } else {
        this.egg_effects.state.timeScale = 1.5;
      }
      if (this.tapCount > 30)
        this.egg_effects.state.setAnimation(
          0,
          this.way == 0 ? "two_step_left" : "two_step_right",
          false
        );

      this.way = this.way == 0 ? 1 : 0;
      this.tapCount++;
    });

    this.egg.state.setAnimation(0, "start", false);
  }
}
