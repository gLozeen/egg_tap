export class Finances {
  totalBet: number;
  betAmount: number;
  balance: number;
  constructor() {
    this.totalBet = 0;
    this.betAmount = 1;
    this.balance = 1000;
  }
  tapHandler() {
    this.totalBet += this.betAmount;

    this.balance -= this.betAmount;
  }
  winHandler() {
    this.totalBet = 0;
  }
}
export const finances = new Finances();
