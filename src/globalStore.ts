import { Spine } from "@esotericsoftware/spine-pixi-v8";
import { BitmapText } from "pixi.js";
import { WinModal } from "./win-modal";
import { EventEmitter } from "eventemitter3";

class GlobalStore {
  side: number = 0;
  tapCount: number = 0;
  egg?: Spine;
  egg_effects?: Spine;
  text?: BitmapText;
  winModal?: WinModal;

  setStore(egg?: Spine, egg_effect?: Spine, text?: BitmapText) {
    this.egg = egg;
    this.egg_effects = egg_effect;
    this.text = text;
  }
}
export const globalStore: GlobalStore = new GlobalStore();
