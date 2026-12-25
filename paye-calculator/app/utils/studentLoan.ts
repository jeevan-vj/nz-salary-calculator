import { calculatePay } from './taxCalculator';

export interface LoanYear {
  income: number;
  repayment: number;
  balance: number;
}

const MAX_YEARS = 40;

/** Projects an interest-free (NZ-based) loan repaid only through PAYE. */
export function projectLoan(balance: number, income: number, growthPercent: number) {
  const rows: LoanYear[] = [];
  while (balance > 0 && rows.length < MAX_YEARS) {
    const due = calculatePay({ annualGross: income, hasStudentLoan: true }).studentLoan;
    const repayment = Math.min(balance, due);
    balance -= repayment;
    rows.push({ income, repayment, balance });
    income *= 1 + growthPercent / 100;
  }
  return { rows, paidOff: balance <= 0 };
}
