import { Assets, Container, Sprite } from "pixi.js";
import { gsap } from "gsap";
import {
  PIES,
  DISCOUNTS,
  ADDITIONAL_SPIN_ANGLE,
  SPIN_DURATION,
} from "./config";
import { Pie } from "./pie";

export class WheelContainer extends Container {
  private pieChildren: Pie[] = [];
  prevWinIndex = 1;

  constructor() {
    super();

    // рисуем колесико
    const wheel = new Sprite(Assets.cache.get("WheelWhole"));
    wheel.anchor.set(0.5);
    wheel.scale.set(2.15);
    this.addChild(wheel);

    // рисуем сегменты
    for (let i = 0; i < 12; i++) {
      const pie = new Pie({
        color: PIES[i % PIES.length],
        discount: DISCOUNTS[i % DISCOUNTS.length],
      });
      this.addChild(pie);
      this.pieChildren.push(pie);
      pie.angle = 30 * i;
    }

    // помечаем
    this.label = "WheelContainer";
  }

  async spin(winIndex: number): Promise<void> {
    return new Promise<void>((resolve) => {
      this.deactivateAll();
      this.angle = this.angle % 360;
      console.log(`Current Angle: ${this.angle}`);
      console.log(`Win Index: ${winIndex}`);

      const pieAngle = 30 * (winIndex - 1);
      const desiredAngle = -pieAngle;

      const targetAngle = desiredAngle + ADDITIONAL_SPIN_ANGLE;
      console.log(`Target Angle: ${targetAngle}`);

      this.prevWinIndex = winIndex;
      gsap.to(this, {
        pixi: {
          angle: targetAngle,
        },
        duration: SPIN_DURATION,
        ease: "back.out(0.35)",
        onComplete: () => {
          const winPie = this.pieChildren[winIndex - 1];
          winPie.isActive = true;
          resolve();
        },
      });
    });
  }

  deactivateAll() {
    this.pieChildren.forEach((pie) => (pie.isActive = false));
  }
}
