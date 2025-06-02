import { PointData, Sprite, TextStyleOptions } from 'pixi.js';
import { SmartContainerArgs } from '../smartContainer/SmartContainer';

export type BaseSymbolPriceConfig = Map<string, Map<string, number>>;

export interface LayoutConfig {
  displaySymbol: {
    position: PointData;
    scale: number;
    defaultAnimationName: string;
  };
  multipliers: {
    bitmapStyle: TextStyleOptions;
    containerPosition: PointData;
    lineHeight: number;
  };
  payouts: {
    textStyle: TextStyleOptions;
    containerPosition: PointData;
    lineHeight: number;
    maxLengthBeforeResize: number;
    smallerFontSize: number;
  };
  smartContainerConfig?: SmartContainerArgs;
}

export interface BaseSymbolPayTableConfig {
  backgroundTexture: Sprite;
  symbolsPayout: BaseSymbolPriceConfig;
  helpers: {
    getBet: () => string;
  };
  correctionOffset?: {
    landscape: PointData;
    portrait: PointData;
  };
  layout?: LayoutConfig;
  onShow?: () => void;
  onHide?: () => void;
}

export const DEFAULT_LAYOUT: LayoutConfig = {
  displaySymbol: {
    position: { x: 175, y: 50 },
    scale: 1.25,
    defaultAnimationName: 'idle',
  },
  multipliers: {
    bitmapStyle: { fontSize: 50 },
    containerPosition: { x: 405, y: 40 },
    lineHeight: 80,
  },
  payouts: {
    textStyle: { fontSize: 50 },
    containerPosition: { x: 700, y: 50 },
    lineHeight: 80,
    maxLengthBeforeResize: 10,
    smallerFontSize: 45,
  },
};
