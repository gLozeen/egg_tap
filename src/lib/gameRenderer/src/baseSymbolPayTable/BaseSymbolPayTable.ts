import { SmartContainer } from '../smartContainer/SmartContainer';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { BitmapText, Container, Sprite, Text, TextStyle } from 'pixi.js';
import { BaseSymbolPayTableConfig, DEFAULT_LAYOUT, LayoutConfig } from './baseConfig';

export class BaseSymbolPayTable extends SmartContainer {
  private readonly config: BaseSymbolPayTableConfig;
  private readonly displaySymbolContainer = new Container();
  private readonly multiplierContainer = new Container();
  private readonly payoutContainer = new Container();
  private readonly displayedSymbolsCache = new Map<string, Spine>();

  private readonly background: Sprite;
  private readonly layout: LayoutConfig;
  private readonly commonPayoutStyle: TextStyle;

  constructor(config: BaseSymbolPayTableConfig) {
    super(config.layout?.smartContainerConfig);

    this.config = config;

    this.layout = {
      displaySymbol: {
        ...DEFAULT_LAYOUT.displaySymbol,
        ...config.layout?.displaySymbol,
      },
      multipliers: {
        ...DEFAULT_LAYOUT.multipliers,
        ...config.layout?.multipliers,
      },
      payouts: {
        ...DEFAULT_LAYOUT.payouts,
        ...config.layout?.payouts,
      },
    };

    this.commonPayoutStyle = new TextStyle({
      ...this.layout.payouts.textStyle,
    });

    this.background = config.backgroundTexture;

    this.addChild(this.background, this.displaySymbolContainer, this.multiplierContainer, this.payoutContainer);
    this.setPayTableRenderable(false);
  }

  public show(symbolName: string, symbolSpine: Spine, animationName?: string): void {
    this.setDisplaySymbol(symbolName, symbolSpine, animationName);
    this.setMultipliers(symbolName);
    this.setPayouts(symbolName);
    this.setPayTableRenderable(true);
    this.config.onShow?.();
  }

  public hide(): void {
    this.setPayTableRenderable(false);
    this.displayedSymbolsCache.forEach((symbol) => {
      symbol.renderable = false;
      symbol.state.clearTracks();
    });
    this.config.onHide?.();
  }

  private setDisplaySymbol(symbolName: string, symbolSpine: Spine, animationName?: string): void {
    const { position, scale, defaultAnimationName } = this.layout.displaySymbol;
    const displayedSymbol = this.displayedSymbolsCache.get(symbolName);

    if (!displayedSymbol) {
      this.displayedSymbolsCache.set(symbolName, symbolSpine);
      this.displaySymbolContainer.scale.set(scale);
      this.displaySymbolContainer.position.set(position.x, position.y);
      this.displaySymbolContainer.addChild(symbolSpine);
    }

    this.displayedSymbolsCache.forEach((symbol, key) => {
      if (key === symbolName) {
        symbol.renderable = true;
        symbol.state.setAnimation(0, animationName ?? defaultAnimationName, true);
      } else {
        symbol.renderable = false;
        symbol.state.clearTracks();
      }
    });
  }

  private setMultipliers(symbolName: string): void {
    const { lineHeight, bitmapStyle, containerPosition } = this.layout.multipliers;
    const multipliers = this.config.symbolsPayout.get(symbolName);
    const children = this.multiplierContainer.children as BitmapText[];

    if (!multipliers) return;
    const multiplierValues = Array.from(multipliers.keys());

    multiplierValues.forEach((key, index) => {
      let multiplierObj = children[index];
      // This condition is necessary because multiplierObj may be undefined during the initial render.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!multiplierObj) {
        multiplierObj = new BitmapText({ text: '', style: { ...bitmapStyle } });
        multiplierObj.anchor.set(0.5, 0);
        multiplierObj.position.set(0, index * lineHeight);
        this.multiplierContainer.addChild(multiplierObj);
      }
      this.multiplierContainer.position.set(containerPosition.x, containerPosition.y);
      multiplierObj.text = key;
      multiplierObj.renderable = true;
    });
  }

  private setPayouts(symbolName: string): void {
    const { lineHeight, containerPosition, maxLengthBeforeResize, smallerFontSize } = this.layout.payouts;
    const payouts = this.config.symbolsPayout.get(symbolName);
    const children = this.payoutContainer.children as Text[];

    if (!payouts) return;
    const payoutsValues = [...payouts.values()];

    payoutsValues.forEach((value, i) => {
      let payoutObj = children[i];
      // This condition is necessary because payoutObj may be undefined during the initial render.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!payoutObj) {
        payoutObj = new Text({ text: '', style: this.commonPayoutStyle });
        payoutObj.anchor.set(0.5, 0.5);
        payoutObj.position.set(0, i * lineHeight);
        this.payoutContainer.addChild(payoutObj);
      }
      this.payoutContainer.position.set(containerPosition.x, containerPosition.y);
      payoutObj.text = Number(value) * Number(this.config.helpers.getBet());
      payoutObj.renderable = true;
    });

    const firstValue = payoutsValues[0]?.toString() ?? '';
    this.updatePayoutTextSize(firstValue, maxLengthBeforeResize, smallerFontSize);
  }

  private updatePayoutTextSize(value: string, maxLen: number, smallerSize: number): void {
    const defaultFontSize = this.layout.payouts.textStyle.fontSize ?? 56;
    this.commonPayoutStyle.fontSize = value.length > maxLen ? smallerSize : defaultFontSize;
  }

  private setPayTableRenderable(renderable: boolean): void {
    this.renderable = renderable;
    this.displaySymbolContainer.renderable = renderable;
  }
}
