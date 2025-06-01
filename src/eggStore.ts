import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { BitmapText } from "pixi.js";

export class EggStore {
  side: number = 0;
  tapCount: number = 0;
  egg?: Spine;
  egg_effects?: Spine;
  text?: BitmapText;

  setSpines(egg?: Spine, egg_effect?: Spine, text?: BitmapText) {
    this.egg = egg;
    this.egg_effects = egg_effect;
    this.text = text;
  }
}
