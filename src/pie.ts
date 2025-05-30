import { Container, Sprite, Assets, TextStyle, Text } from "pixi.js";
import { PieColor, DiscountValue } from "./types";
import {gsap} from 'gsap';

export class Pie extends Container {
  private pieSprite: Sprite;
  private color: PieColor;
  private item: Sprite;
  constructor(options: {
    color: PieColor;
    discount: DiscountValue;
  }) {
    super();
    this.color = options.color;
    this.pieSprite = new Sprite(Assets.cache.get(options.color));
    this.pieSprite.anchor.set(0.5, 1);
    this.pieSprite.scale.set(0.8);
    this.addChild(this.pieSprite);
    const text = new Text({
      text: `-${options.discount}%`,
      style: new TextStyle({
        fontSize: 20,
        fill: 0xffffff,
        stroke: { width: 4, color: 0x2a2a2a, alpha: 0.5 },
      }),
    });
    text.y = -140;
    text.anchor.set(0.5);
    this.addChild(text);

    this.item = new Sprite(Assets.cache.get(this.color + "Item"));
    this.item.y = -200;
    this.item.scale.set(0.07);
    this.item.anchor.set(0.5);
    this.addChild(this.item);
  }

  set isActive(value: boolean) {
    if (value) {
      this.pieSprite.texture = Assets.cache.get(this.color + "Active");
      gsap.to(this.item, {
        pixi: {
          scale: 0.092,
        },
        duration: 0.1,
        ease: "back.out(0.35)",
        yoyo: true,
        repeat: 3,
      });
    } else {
      this.pieSprite.texture = Assets.cache.get(this.color);
      this.item.scale.set(0.07);
    }
  }
}
