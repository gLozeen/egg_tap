import { Graphics } from 'pixi.js';
import type { FillInput } from 'pixi.js/lib/scene/graphics/shared/FillTypes';

/**
 * All Screen Rectangle Shadow
 */
export class ScreenShadow extends Graphics {
  constructor(
    x: number,
    y: number,
    private style: FillInput,
  ) {
    super();
    this.rect(x, y, document.body.clientWidth, document.body.clientHeight).fill(style);
    this.renderable = false;
  }

  onResize() {
    this.clear().rect(this.x, this.y, document.body.clientWidth, document.body.clientHeight).fill(this.style);
  }
}
