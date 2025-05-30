import { PIES, DISCOUNTS } from "./config";

export type Phase = string;

export type PhaseHandler = () => Promise<Phase>;

export type PieColor = typeof PIES[number];
export type DiscountValue = typeof DISCOUNTS[number];
