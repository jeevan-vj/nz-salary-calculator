import type { Job } from '../types/income';
import {
  accLevy, calculatePay, incomeTax, PayResult, periodsPerYear, secondaryCodeFor, TaxCode,
} from './taxCalculator';

export interface JobResult extends PayResult {
  id: string;
  taxCode: TaxCode;
}

export interface MultipleIncomeResult {
  jobs: JobResult[];
  /** What employers deduct through the year. */
  total: PayResult;
  /** Income tax actually due on the combined income. */
  taxDue: number;
  /** Positive: likely refund. Negative: likely tax to pay. */
  yearEndDifference: number;
  /** ACC charged above the annual cap when each job is levied separately. */
  accOverpaid: number;
}

function yearFraction(job: Job): number {
  return job.period === 'year' ? 1 : Math.min(52, Math.max(0, job.weeksPerYear)) / 52;
}

/** The first job is the main job (code M); the rest use the secondary code for the total income. */
export function calculateMultipleIncome(
  jobs: Job[],
  { hasStudentLoan, kiwiSaverRate }: { hasStudentLoan: boolean; kiwiSaverRate: number },
): MultipleIncomeResult {
  // Employers deduct per pay, as if the same pay continued all year, so work out
  // a full year of deductions and then take the share for the weeks worked.
  const fullYear = jobs.map((job) => job.amount * periodsPerYear(job.period, job.hoursPerWeek));
  const totalGross = jobs.reduce((sum, job, i) => sum + fullYear[i] * yearFraction(job), 0);
  const secondaryCode = secondaryCodeFor(totalGross);

  const results = jobs.map((job, i): JobResult => {
    const taxCode = i === 0 ? 'M' : secondaryCode;
    const pay = calculatePay({ annualGross: fullYear[i], taxCode, hasStudentLoan, kiwiSaverRate });
    const share = yearFraction(job);
    return {
      id: job.id,
      taxCode,
      gross: pay.gross * share,
      tax: pay.tax * share,
      credit: pay.credit * share,
      acc: pay.acc * share,
      kiwiSaver: pay.kiwiSaver * share,
      studentLoan: pay.studentLoan * share,
      net: pay.net * share,
    };
  });

  const sum = (key: keyof PayResult) => results.reduce((acc, job) => acc + job[key], 0);
  const total: PayResult = {
    gross: sum('gross'), tax: sum('tax'), credit: sum('credit'), acc: sum('acc'),
    kiwiSaver: sum('kiwiSaver'), studentLoan: sum('studentLoan'), net: sum('net'),
  };
  const taxDue = incomeTax(total.gross);

  return {
    jobs: results,
    total,
    taxDue,
    yearEndDifference: total.tax - taxDue,
    accOverpaid: Math.max(0, total.acc - accLevy(total.gross)),
  };
}
