import { SmartContainer } from '../smartContainer/SmartContainer';
import { resizeObject } from '../resizeObject';
import gsap from 'gsap';
import { Text, TextOptions } from 'pixi.js';

export class BaseAnnouncer extends SmartContainer {
  protected readonly tapToContinueText: Text;
  protected readonly tapToContinueTextStatic: string;
  private baseCounterTween: gsap.core.Tween | null = null;

  constructor(textObject: TextOptions) {
    super();
    this.tapToContinueText = new Text({ ...textObject });
    this.tapToContinueText.anchor.set(0.5, 0);
    this.tapToContinueText.renderable = false;
    this.tapToContinueTextStatic = textObject.text as string;

    this.addChild(this.tapToContinueText);
    this.updateBaseTextPosition();
  }

  protected showBaseAnnouncer(buyMore?: boolean): void {
    this.tapToContinueText.renderable = !buyMore;
    this.updateBaseTextPosition();
  }

  protected updateBaseTextPosition(): void {
    if (resizeObject.isPortrait) {
      this.tapToContinueText.position.set(0, 755);
    } else {
      this.tapToContinueText.position.set(0, 425);
    }
  }

  protected startBaseCountTimer(onHideCallback: () => void): void {
    let currentCount = 5;

    const updateBaseCounter = () => {
      if (currentCount > 0) {
        this.tapToContinueText.text = `${this.tapToContinueTextStatic} [${currentCount}]`;
        currentCount--;
        this.clearBaseCounter();
        this.baseCounterTween = gsap.delayedCall(1, updateBaseCounter);
      } else {
        onHideCallback();
        this.clearBaseCounter();
      }
    };

    updateBaseCounter();
  }

  protected clearBaseCounter(): void {
    if (this.baseCounterTween) {
      this.baseCounterTween.kill();
      this.baseCounterTween = null;
    }
  }

  protected hideBaseAnnouncer(): void {
    this.tapToContinueText.renderable = false;
    this.clearBaseCounter();
  }

  destroyBaseAnnouncer = (): void => {
    this.tapToContinueText.destroy();
    this.removeChildren();
    this.destroy({ children: true });
  };
}
