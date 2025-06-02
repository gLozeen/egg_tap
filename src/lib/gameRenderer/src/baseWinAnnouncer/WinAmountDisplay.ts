import { BitmapText } from 'pixi.js';

export interface WinAmountDisplayConfig {
  position?: { x: number; y: number };
  formatFn?: (amount: number) => string;
  bitMap: BitmapText | null;
}

export const defaultWinAmountDisplayConfig: Required<WinAmountDisplayConfig> = {
  position: { x: 0, y: 0 },
  formatFn: (amount: number) => amount.toString(),
  bitMap: null,
};

export class WinAmountDisplay {
  private readonly defaultConfig: Required<WinAmountDisplayConfig> = defaultWinAmountDisplayConfig;

  private config = this.defaultConfig;

  protected textField: BitmapText;
  constructor(config: WinAmountDisplayConfig) {
    this.config = {
      ...this.defaultConfig,
      ...config,
    };

    if (!this.config.bitMap) {
      throw new Error('You need to set WinAmountDisplay text');
    }
    this.textField = this.config.bitMap;
    this.textField.anchor.set(0.5);
    this.textField.scale.y *= -1;
    this.textField.position.set(this.config.position.x, this.config.position.y);
  }

  public getTextField(): BitmapText {
    return this.textField;
  }

  public setAmount(amount: number): void {
    const { bitMap, formatFn } = this.config;
    if (!bitMap) {
      throw new Error('You need to set WinAmountDisplay text');
    }
    bitMap.text = formatFn(amount);
  }
}
