import { Container, FillGradient, FillPattern, FillStyle, Texture } from 'pixi.js';
import { BaseLoaderProgressBar } from './BaseLoaderProgressBar';
import type { ColorSource } from 'pixi.js/lib/color/Color';
import { SmartContainer } from '../smartContainer/SmartContainer';

export interface EndElementOptions {
  object: Container | SmartContainer;
  offset?: { x: number; y: number };
  zIndex?: number;
}

export interface ProgressBarColors {
  bgColor: ColorSource | FillGradient | FillPattern | FillStyle;
  fillColor: ColorSource | FillGradient | FillPattern | FillStyle | Texture;
}

export class BaseLoaderScene extends Container {
  protected baseProgressBar: BaseLoaderProgressBar;

  constructor(colors: ProgressBarColors) {
    super();
    this.baseProgressBar = new BaseLoaderProgressBar(colors);
    this.addChild(this.baseProgressBar);
  }

  protected updateProgress(progress: number): void {
    this.baseProgressBar.setProgress(progress);
  }

  protected setObjectAtFillEnd(options: EndElementOptions): void {
    this.baseProgressBar.setElementAtFillEnd(options);
  }

  onResize = (): void => {
    this.baseProgressBar.onResize();
  };

  destroyBaseLoaderScene(): void {
    this.baseProgressBar.destroy({ children: true });
    this.removeChildren();
    this.destroy({ children: true });
  }
}
