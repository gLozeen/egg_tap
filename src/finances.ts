import { makeAutoObservable } from "mobx";
import { SlotMath, SlotOutcome } from "./slotMath";

export class Finances {
  totalBet: number;
  betAmount: number;
  balance: number;
  slotMath: SlotMath;

  constructor() {
    makeAutoObservable(this);
    this.totalBet = 0;
    this.betAmount = 1;
    this.balance = 1000;
    this.slotMath = new SlotMath();
  }

  tapHandler() {
    this.totalBet += this.betAmount;

    this.balance -= this.betAmount;
  }
  winHandler() {
    const winOutcome: SlotOutcome = this.slotMath.getRandomOutcome();
    this.balance += this.slotMath.calculateWin(
      this.totalBet,
      winOutcome.multiplier
    );
    this.totalBet = 0;
  }
}
export const finances = new Finances();
