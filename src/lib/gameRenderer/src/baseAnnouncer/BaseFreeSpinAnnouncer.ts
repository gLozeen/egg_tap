import { BaseAnnouncer } from './BaseAnnouncer';
import { Text, TextOptions } from 'pixi.js';
import { resizeObject } from '../resizeObject';

export class BaseFreeSpinAnnouncer extends BaseAnnouncer {
  protected readonly congratulationText: Text;
  protected readonly youWonText: Text;

  constructor(tapToContinueText: TextOptions, youWonText: TextOptions, congratulationText: TextOptions) {
    super(tapToContinueText);

    this.congratulationText = new Text({ ...congratulationText });
    this.youWonText = new Text({ ...youWonText });

    this.addChild(this.congratulationText, this.youWonText);

    this.congratulationText.renderable = false;
    this.youWonText.renderable = false;
    this.renderable = false;

    this.updateBaseFSTextPositions();
  }

  protected showBaseFSAnnouncer(onHideCallback: () => void): void {
    this.updateBaseFSTextPositions();
    this.congratulationText.renderable = true;
    this.youWonText.renderable = true;
    this.renderable = true;
    this.showBaseAnnouncer();
    this.startBaseCountTimer(onHideCallback);
  }

  private updateBaseFSTextPositions(): void {
    if (resizeObject.isPortrait) {
      this.congratulationText.position.set(0, -850);
      this.youWonText.position.set(0, -705);
    } else {
      this.congratulationText.position.set(0, -500);
      this.youWonText.position.set(0, -360);
    }
  }

  onResize = (): void => {
    this.updateBaseFSTextPositions();
    this.updateBaseTextPosition();
  };

  protected hideBaseFSAnnouncer(): void {
    this.congratulationText.renderable = false;
    this.youWonText.renderable = false;
    this.renderable = false;
    this.hideBaseAnnouncer();
  }

  protected destroyFSAnnouncer = (): void => {
    this.congratulationText.destroy();
    this.youWonText.destroy();
    this.destroyBaseAnnouncer();
  };
}
