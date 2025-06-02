import { BaseAnnouncer } from './BaseAnnouncer';
import { Text, TextOptions } from 'pixi.js';
import { resizeObject } from '../resizeObject';

export class BaseTotalWinAnnouncer extends BaseAnnouncer {
  protected readonly totalWinText: Text;

  private isBuyMore: boolean = false;

  constructor(tapToContinueText: TextOptions, totalWinText: TextOptions) {
    super(tapToContinueText);
    this.totalWinText = new Text({ ...totalWinText });

    this.totalWinText.anchor.set(0.5, 0);
    this.totalWinText.renderable = false;
    this.renderable = false;
    this.addChild(this.totalWinText);
  }

  protected showBaseTotalWinAnnouncer(isBuyMore: boolean = false, onHideCallback: () => void): void {
    this.isBuyMore = isBuyMore;
    this.renderable = true;
    this.totalWinText.renderable = true;
    this.showBaseAnnouncer(isBuyMore);
    this.startBaseCountTimer(onHideCallback);
    this.updateBaseTotalWinTextPositions();
  }

  private updateBaseTotalWinTextPositions(): void {
    if (resizeObject.isPortrait) {
      this.totalWinText.position.set(0, -305);
    } else {
      this.totalWinText.position.set(0, this.isBuyMore ? -345 : -300);
    }
  }

  onResize = (): void => {
    this.updateBaseTotalWinTextPositions();
    this.updateBaseTextPosition();
  };

  hideBaseTotalWinAnnouncer(): void {
    this.totalWinText.renderable = false;
    this.renderable = false;
    this.hideBaseAnnouncer();
  }

  destroyTotalWinAnnouncer = (): void => {
    this.totalWinText.destroy();
    this.removeChildren();
    this.destroy({ children: true });
    this.destroyBaseAnnouncer();
  };
}
