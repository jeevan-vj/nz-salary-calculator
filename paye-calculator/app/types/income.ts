import type { PayPeriod } from '../utils/taxCalculator';

export interface Job {
  id: string;
  amount: number;
  period: PayPeriod;
  hoursPerWeek: number;
  /** Weeks worked in the tax year. Ignored when the amount is for the year. */
  weeksPerYear: number;
}
