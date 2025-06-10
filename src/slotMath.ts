// Slot outcomes based on the CSV data
export const slotOutcomes = [
  { multiplier: 0.5, weight: 125000 },
  { multiplier: 0.7, weight: 100000 },
  { multiplier: 0.8, weight: 100000 },
  { multiplier: 0.9, weight: 5000 },
  { multiplier: 0.95, weight: 5000 },
  { multiplier: 1.1, weight: 1000 },
  { multiplier: 1.15, weight: 10000 },
  { multiplier: 1.2, weight: 10000 },
  { multiplier: 1.25, weight: 10000 },
  { multiplier: 1.3, weight: 10000 },
  { multiplier: 1.4, weight: 10000 },
  { multiplier: 1.5, weight: 50000 },
  { multiplier: 1.6, weight: 500 },
  { multiplier: 1.8, weight: 500 },
  { multiplier: 2, weight: 500 },
  { multiplier: 2.2, weight: 5000 },
  { multiplier: 2.5, weight: 500 },
  { multiplier: 3, weight: 100 },
  { multiplier: 4, weight: 100 },
  { multiplier: 5, weight: 500 },
  { multiplier: 6, weight: 100 },
  { multiplier: 7, weight: 100 },
  { multiplier: 8, weight: 100 },
  { multiplier: 10, weight: 1000 },
  { multiplier: 12, weight: 50 },
  { multiplier: 15, weight: 500 },
  { multiplier: 17, weight: 50 },
  { multiplier: 18, weight: 50 },
  { multiplier: 20, weight: 150 },
  { multiplier: 22, weight: 50 },
  { multiplier: 25, weight: 100 },
  { multiplier: 30, weight: 100 },
  { multiplier: 35, weight: 10 },
  { multiplier: 40, weight: 100 },
  { multiplier: 45, weight: 10 },
  { multiplier: 50, weight: 100 },
  { multiplier: 60, weight: 10 },
  { multiplier: 70, weight: 10 },
  { multiplier: 80, weight: 10 },
  { multiplier: 100, weight: 50 },
];

export const TOTAL_WEIGHT = 446350;

// Average multiplier (RTP): 0.9577
// Min multiplier: 0.5
// Max multiplier: 100

export interface SlotOutcome {
  multiplier: number;
  weight: number;
}

export class SlotMath {
  private cumulativeWeights: number[] = [];
  
  constructor() {
    this.buildCumulativeWeights();
  }
  
  private buildCumulativeWeights(): void {
    let cumulative = 0;
    this.cumulativeWeights = slotOutcomes.map(outcome => {
      cumulative += outcome.weight;
      return cumulative;
    });
  }
  
  /**
   * Get a random outcome based on weighted probabilities
   */
  public getRandomOutcome(): SlotOutcome {
    const random = Math.random() * TOTAL_WEIGHT;
    
    for (let i = 0; i < this.cumulativeWeights.length; i++) {
      if (random < this.cumulativeWeights[i]) {
        return slotOutcomes[i];
      }
    }
    
    // Fallback (should never happen)
    return slotOutcomes[slotOutcomes.length - 1];
  }
  
  /**
   * Calculate win amount based on bet and multiplier
   */
  public calculateWin(bet: number, multiplier: number): number {
    return Math.round(bet * multiplier * 100) / 100;
  }
}