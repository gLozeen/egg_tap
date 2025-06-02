import { ProgressBar } from '@pixi/ui';
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { SmartContainer } from '../smartContainer/SmartContainer';
import { EndElementOptions, ProgressBarColors } from './BaseLoaderScene';

export class BaseLoaderProgressBar extends Container {
  progressBarContainer: SmartContainer;
  private readonly progressBar: ProgressBar;
  private readonly progressBarText: Text;
  private endElementOptions: EndElementOptions | undefined;

  constructor(colors: ProgressBarColors) {
    super();

    this.progressBarContainer = new SmartContainer({
      landscapeData: {
        viewportWidth: 1920,
        viewportHeight: 1080,
        align: 'center',
        valign: 'bottom',
        correctionOffsetY: -68,
        correctionOffsetX: -906,
      },
      portraitData: {
        viewportWidth: 1080,
        viewportHeight: 1920,
        align: 'center',
        valign: 'bottom',
        correctionOffsetY: -68,
        correctionOffsetX: -486,
      },
    });

    this.progressBar = new ProgressBar({
      bg: new Graphics().roundRect(0, 0, 1812, 14, 8).fill(colors.bgColor),
      fill: new Graphics().roundRect(0, 0, 1812, 14, 8).fill(colors.fillColor),
      progress: 1,
    });

    this.progressBarText = new Text({
      style: new TextStyle({
        fontFamily: 'Inter',
        fontWeight: 'bold',
        fill: 0xe6e6e6,
        fontSize: 34,
      }),
    });
    this.progressBarText.anchor.set(0.5, 1);

    this.progressBarContainer.addChild(this.progressBar, this.progressBarText);
    this.addChild(this.progressBarContainer);
  }

  setElementAtFillEnd(options: EndElementOptions): void {
    this.endElementOptions = options;
    this.endElementOptions.object.zIndex = this.endElementOptions.zIndex ?? 0;
    this.progressBarContainer.addChild(this.endElementOptions.object);

    this.updateEndElementPosition();
  }

  setProgress(progress: number): void {
    this.progressBar.progress = Math.floor(progress * 100);
    this.progressBarText.text = `${this.progressBar.progress}%`;

    this.updateEndElementPosition();
  }

  private updateEndElementPosition(): void {
    if (!this.endElementOptions) return;

    const progress = this.progressBar.progress / 100;
    this.endElementOptions.object.position.set(
      Math.floor(this.progressBar.width * progress) +
        this.progressBar.getGlobalPosition().x +
        (this.endElementOptions.offset?.x ?? 0),
      this.endElementOptions.offset?.y ?? 0,
    );
  }

  onResize = (): void => {
    const isPortrait = document.body.clientHeight > document.body.clientWidth;
    this.progressBar.scale.set(isPortrait ? 0.536 : 1, 1);
    this.progressBarText.position.set(this.progressBar.width / 2, -28);

    this.updateEndElementPosition();
  };
}
