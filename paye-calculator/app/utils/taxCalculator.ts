import { Bracket, CURRENT_RATES as R } from './taxRates';

export type PayPeriod = 'year' | 'month' | 'fortnight' | 'week' | 'hour';

export type TaxCode =
  | 'M' | 'ME'
  | 'SB' | 'S' | 'SH' | 'ST' | 'SA'
  | 'CAE' | 'EDW' | 'NSW';

export interface TaxCodeInfo {
  code: TaxCode;
  group: 'main' | 'secondary' | 'special';
  description: string;
  /** Flat income tax rate, before the ACC levy. Main codes use the brackets. */
  flatRate?: number;
  canHaveStudentLoan: boolean;
  canHaveKiwiSaver: boolean;
}

const [b1, b2, b3, b4, b5] = R.incomeTax.map((b) => b.rate);
const standard = { canHaveStudentLoan: true, canHaveKiwiSaver: true };

export const TAX_CODES: TaxCodeInfo[] = [
  { code: 'M', group: 'main', description: 'Main job', ...standard },
  { code: 'ME', group: 'main', description: 'Main job, with independent earner credit', ...standard },
  { code: 'SB', group: 'secondary', description: 'Second job, total income up to $15,600', flatRate: b1, ...standard },
  { code: 'S', group: 'secondary', description: 'Second job, total income $15,601 – $53,500', flatRate: b2, ...standard },
  { code: 'SH', group: 'secondary', description: 'Second job, total income $53,501 – $78,100', flatRate: b3, ...standard },
  { code: 'ST', group: 'secondary', description: 'Second job, total income $78,101 – $180,000', flatRate: b4, ...standard },
  { code: 'SA', group: 'secondary', description: 'Second job, total income over $180,000', flatRate: b5, ...standard },
  { code: 'CAE', group: 'special', description: 'Casual agricultural worker', flatRate: 0.175, ...standard },
  { code: 'EDW', group: 'special', description: 'Election day worker', flatRate: 0.175, canHaveStudentLoan: false, canHaveKiwiSaver: true },
  { code: 'NSW', group: 'special', description: 'Non-resident seasonal worker', flatRate: 0.105, canHaveStudentLoan: false, canHaveKiwiSaver: false },
];

export function getTaxCode(code: TaxCode): TaxCodeInfo {
  return TAX_CODES.find((c) => c.code === code)!;
}

/** The code as written on an IR330 form, e.g. "M SL". */
export function fullTaxCode(code: TaxCode, hasStudentLoan: boolean): string {
  return hasStudentLoan && getTaxCode(code).canHaveStudentLoan ? `${code} SL` : code;
}

/** IRD picks the secondary code from your total income across every job. */
export function secondaryCodeFor(totalAnnualIncome: number): TaxCode {
  const codes: TaxCode[] = ['SB', 'S', 'SH', 'ST', 'SA'];
  return codes[R.incomeTax.findIndex((b) => totalAnnualIncome <= b.upTo)];
}

export interface BracketSlice {
  rate: number;
  amount: number;
  tax: number;
}

/** Splits income across the tax brackets. */
export function bracketBreakdown(income: number, brackets: Bracket[] = R.incomeTax): BracketSlice[] {
  let from = 0;
  return brackets.map(({ upTo, rate }) => {
    const amount = Math.max(0, Math.min(income, upTo) - from);
    from = upTo;
    return { rate, amount, tax: amount * rate };
  });
}

export function incomeTax(income: number): number {
  return bracketBreakdown(income).reduce((sum, slice) => sum + slice.tax, 0);
}

export function independentEarnerCredit(income: number): number {
  const { from, abatesFrom, to, amount, abatement } = R.ietc;
  if (income < from || income > to) return 0;
  return Math.max(0, amount - Math.max(0, income - abatesFrom) * abatement);
}

export function accLevy(income: number): number {
  return Math.min(income, R.acc.maxEarnings) * R.acc.rate;
}

export interface PayInput {
  annualGross: number;
  taxCode?: TaxCode;
  hasStudentLoan?: boolean;
  /** Percentage of gross pay; 0 when not in KiwiSaver. */
  kiwiSaverRate?: number;
}

export interface PayResult {
  gross: number;
  /** Income tax after any independent earner credit; excludes ACC. */
  tax: number;
  credit: number;
  acc: number;
  kiwiSaver: number;
  studentLoan: number;
  net: number;
}

export function calculatePay({
  annualGross,
  taxCode = 'M',
  hasStudentLoan = false,
  kiwiSaverRate = 0,
}: PayInput): PayResult {
  const code = getTaxCode(taxCode);
  const gross = Math.max(0, annualGross);

  const credit = taxCode === 'ME' ? independentEarnerCredit(gross) : 0;
  const tax = code.flatRate === undefined ? incomeTax(gross) - credit : gross * code.flatRate;
  const acc = accLevy(gross);
  const kiwiSaver = code.canHaveKiwiSaver ? gross * (kiwiSaverRate / 100) : 0;

  // Only the main job gets the repayment threshold; other codes pay from the first dollar.
  const threshold = code.group === 'main' ? R.studentLoan.threshold : 0;
  const studentLoan =
    hasStudentLoan && code.canHaveStudentLoan ? Math.max(0, gross - threshold) * R.studentLoan.rate : 0;

  return { gross, tax, credit, acc, kiwiSaver, studentLoan, net: gross - tax - acc - kiwiSaver - studentLoan };
}

export function periodsPerYear(period: PayPeriod, hoursPerWeek: number): number {
  switch (period) {
    case 'year': return 1;
    case 'month': return 12;
    case 'fortnight': return 26;
    case 'week': return 52;
    case 'hour': return hoursPerWeek * 52;
  }
}

export interface KiwiSaverSummary {
  employee: number;
  employerGross: number;
  esctRate: number;
  employerNet: number;
  government: number;
  total: number;
}

/** One year of KiwiSaver contributions, assuming the employer pays the compulsory minimum. */
export function kiwiSaverContributions(annualGross: number, employeeRate: number): KiwiSaverSummary {
  const { employerMinimum, government: govt } = R.kiwiSaver;
  // Employers may match a temporary reduced rate, so assume that they do.
  const employerRate = employeeRate === 0 ? 0 : Math.min(employeeRate, employerMinimum);
  const employee = annualGross * (employeeRate / 100);
  const employerGross = annualGross * (employerRate / 100);
  const esctRate = R.esct.find((b) => annualGross + employerGross <= b.upTo)!.rate;
  const employerNet = employerGross * (1 - esctRate);
  const government = annualGross > govt.incomeCap ? 0 : Math.min(govt.max, employee * govt.matchRate);
  return { employee, employerGross, esctRate, employerNet, government, total: employee + employerNet + government };
}
