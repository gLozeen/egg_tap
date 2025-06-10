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
  winHandler(): number {
    const winOutcome: SlotOutcome = this.slotMath.getRandomOutcome();
    const totalWin = this.slotMath.calculateWin(
      this.totalBet,
      winOutcome.multiplier
    );
    this.balance += totalWin;
    this.totalBet = 0;
    return totalWin;
  }
  setBetAmount(newBet: number) {
    if (newBet > 0) this.betAmount = newBet;
  }
}
export const finances = new Finances();
