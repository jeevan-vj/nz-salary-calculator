/**
 * Single source of truth for every rate, threshold and cap used by the
 * calculators AND the page copy. Do not hard-code these numbers elsewhere.
 *
 * Yearly update: add a new entry, point CURRENT_RATES at it, update the tests.
 * Known for 2027-28 (IRD): ACC earners' levy 1.83%, maximum earnings $160,244.
 * KiwiSaver's default rate is due to rise to 4% on 1 April 2028.
 */
export interface Bracket {
  /** Upper bound of the band (inclusive). */
  upTo: number;
  rate: number;
}

export interface TaxYearRates {
  label: string;
  startsOn: string;
  endsOn: string;
  incomeTax: Bracket[];
  acc: { rate: number; maxEarnings: number };
  /** Independent earner tax credit, paid through the ME tax code. */
  ietc: { from: number; abatesFrom: number; to: number; amount: number; abatement: number };
  studentLoan: { threshold: number; weeklyThreshold: number; rate: number };
  kiwiSaver: {
    /** Standard employee rates, as percentages. */
    employeeRates: number[];
    defaultRate: number;
    /** Available for up to 12 months by applying to IRD. */
    temporaryRate: number;
    employerMinimum: number;
    government: { matchRate: number; max: number; incomeCap: number };
  };
  /** Employer superannuation contribution tax: one flat rate, set by salary + employer contributions. */
  esct: Bracket[];
  minimumWage: { adult: number; startingOut: number };
}

const RATES_2026_27: TaxYearRates = {
  label: '2026/27',
  startsOn: '1 April 2026',
  endsOn: '31 March 2027',
  // https://www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/tax-rates-for-individuals
  incomeTax: [
    { upTo: 15600, rate: 0.105 },
    { upTo: 53500, rate: 0.175 },
    { upTo: 78100, rate: 0.3 },
    { upTo: 180000, rate: 0.33 },
    { upTo: Infinity, rate: 0.39 },
  ],
  // https://www.ird.govt.nz/income-tax/income-tax-for-individuals/acc-clients-and-carers/acc-earners-levy-rates
  acc: { rate: 0.0175, maxEarnings: 156641 },
  // https://www.ird.govt.nz/income-tax/income-tax-for-individuals/individual-tax-credits/independent-earner-tax-credit-ietc
  ietc: { from: 24000, abatesFrom: 66000, to: 70000, amount: 520, abatement: 0.13 },
  // https://www.ird.govt.nz/student-loans/living-in-new-zealand-with-a-student-loan/repaying-my-student-loan-when-i-earn-salary-or-wages
  studentLoan: { threshold: 24128, weeklyThreshold: 464, rate: 0.12 },
  // https://www.ird.govt.nz/kiwisaver-changes
  kiwiSaver: {
    employeeRates: [3.5, 4, 6, 8, 10],
    defaultRate: 3.5,
    temporaryRate: 3,
    employerMinimum: 3.5,
    government: { matchRate: 0.25, max: 260.72, incomeCap: 180000 },
  },
  // IRD payroll calculations and business rules specification 2026
  esct: [
    { upTo: 18720, rate: 0.105 },
    { upTo: 64200, rate: 0.175 },
    { upTo: 93720, rate: 0.3 },
    { upTo: 216000, rate: 0.33 },
    { upTo: Infinity, rate: 0.39 },
  ],
  // https://www.employment.govt.nz/news-and-updates/minimum-wage-is-increasing-on-1-april-2026
  minimumWage: { adult: 23.95, startingOut: 19.16 },
};

export const CURRENT_RATES = RATES_2026_27;

export const MAX_ACC_LEVY = CURRENT_RATES.acc.rate * CURRENT_RATES.acc.maxEarnings;

/** Stats NZ, median wage and salary earnings, June 2026 quarter. */
export const MEDIAN_EARNINGS = { weekly: 1419, hourly: 35.96, period: 'June 2026 quarter' };
