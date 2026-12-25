import type { Job } from '../types/income';
import { describeBands, money } from './format';
import { calculateMultipleIncome } from './multipleIncomeTaxCalculator';
import { parseAmount } from './salaryParser';
import { projectLoan } from './studentLoan';
import {
  accLevy, calculatePay, fullTaxCode, incomeTax, independentEarnerCredit, kiwiSaverContributions,
  periodsPerYear, secondaryCodeFor, TaxCode,
} from './taxCalculator';
import { CURRENT_RATES, MAX_ACC_LEVY } from './taxRates';

// Expected values are worked by hand from IRD's 2026/27 rates, not from the code's constants.

describe('income tax', () => {
  test.each([
    [0, 0],
    [15600, 1638],
    [53500, 8270.5],
    [70000, 13220.5],
    [78100, 15650.5],
    [180000, 49277.5],
    [200000, 57077.5],
  ])('$%d pays $%d', (income, tax) => expect(incomeTax(income)).toBeCloseTo(tax, 2));
});

describe('ACC levy', () => {
  test('is 1.75% below the cap', () => expect(accLevy(70000)).toBeCloseTo(1225, 2));
  test('stops at the maximum earnings', () => {
    expect(accLevy(156641)).toBeCloseTo(2741.22, 2);
    expect(accLevy(200000)).toBeCloseTo(2741.22, 2);
    expect(MAX_ACC_LEVY).toBeCloseTo(2741.22, 2);
  });
});

describe('independent earner credit (ME)', () => {
  test.each([
    [23999, 0], [24000, 520], [66000, 520], [68000, 260], [70000, 0], [70001, 0],
  ])('$%d gets $%d', (income, credit) => expect(independentEarnerCredit(income)).toBeCloseTo(credit, 2));

  test('only applies to ME', () => {
    const m = calculatePay({ annualGross: 50000 });
    const me = calculatePay({ annualGross: 50000, taxCode: 'ME' });
    expect(me.net - m.net).toBeCloseTo(520, 2);
  });
});

describe('tax codes', () => {
  test.each<[TaxCode, number]>([
    ['SB', 1050], ['S', 1750], ['SH', 3000], ['ST', 3300], ['SA', 3900],
    ['CAE', 1750], ['EDW', 1750], ['NSW', 1050],
  ])('%s taxes $10,000 at a flat rate: $%d', (taxCode, tax) =>
    expect(calculatePay({ annualGross: 10000, taxCode }).tax).toBeCloseTo(tax, 2));

  test('CAE and EDW match IRD\'s combined 19.25% including ACC', () => {
    const { tax, acc } = calculatePay({ annualGross: 10000, taxCode: 'CAE' });
    expect(tax + acc).toBeCloseTo(1925, 2);
  });

  test('NSW has no KiwiSaver or student loan; EDW has no student loan', () => {
    const nsw = calculatePay({ annualGross: 40000, taxCode: 'NSW', hasStudentLoan: true, kiwiSaverRate: 4 });
    expect([nsw.kiwiSaver, nsw.studentLoan]).toEqual([0, 0]);
    expect(calculatePay({ annualGross: 40000, taxCode: 'EDW', hasStudentLoan: true }).studentLoan).toBe(0);
  });

  test('are written the way IRD writes them', () => {
    expect(fullTaxCode('M', true)).toBe('M SL');
    expect(fullTaxCode('SB', false)).toBe('SB');
    expect(fullTaxCode('NSW', true)).toBe('NSW');
  });

  test.each([[15600, 'SB'], [15601, 'S'], [53500, 'S'], [78100, 'SH'], [180000, 'ST'], [180001, 'SA']])(
    'total income of $%d uses %s', (income, code) => expect(secondaryCodeFor(income as number)).toBe(code));
});

describe('student loan', () => {
  test('main job pays 12% above the threshold', () => {
    expect(calculatePay({ annualGross: 24128, hasStudentLoan: true }).studentLoan).toBe(0);
    expect(calculatePay({ annualGross: 50000, hasStudentLoan: true }).studentLoan).toBeCloseTo(3104.64, 2);
  });
  test('second job pays 12% from the first dollar', () =>
    expect(calculatePay({ annualGross: 10000, taxCode: 'SB', hasStudentLoan: true }).studentLoan).toBeCloseTo(1200, 2));
});

test('take-home pay is gross less every deduction', () => {
  const pay = calculatePay({ annualGross: 70000, kiwiSaverRate: 3.5, hasStudentLoan: true });
  // 70000 - 13220.50 - 1225 - 2450 - 5504.64
  expect(pay.net).toBeCloseTo(47599.86, 2);
});

describe('KiwiSaver', () => {
  test('employer and government contributions on $70,000 at 3.5%', () => {
    const ks = kiwiSaverContributions(70000, 3.5);
    expect(ks.employee).toBeCloseTo(2450, 2);
    expect(ks.employerGross).toBeCloseTo(2450, 2);
    expect(ks.esctRate).toBe(0.3); // 72,450 is in the 64,201 - 93,720 band
    expect(ks.employerNet).toBeCloseTo(1715, 2);
    expect(ks.government).toBeCloseTo(260.72, 2);
  });
  test('employer pays 3.5% even when the employee pays more', () =>
    expect(kiwiSaverContributions(70000, 10).employerGross).toBeCloseTo(2450, 2));
  test('government match is 25% up to the cap, and stops above $180,000', () => {
    expect(kiwiSaverContributions(20000, 3.5).government).toBeCloseTo(175, 2);
    expect(kiwiSaverContributions(180001, 3.5).government).toBe(0);
  });
  test('nothing is paid when not contributing', () => expect(kiwiSaverContributions(70000, 0).total).toBe(0));
});

describe('amount parsing', () => {
  test.each([
    ['23.95', 23.95], ['35.50', 35.5], ['$70,000', 70000], ['70k', 70000], ['72.5K', 72500], ['.5', 0.5],
  ])('%s', (text, value) => expect(parseAmount(text)).toBeCloseTo(value, 5));
  test.each(['', '-5', 'abc', '1.2.3', '0', 'k', '70kk', '999999999'])('rejects "%s"', (text) =>
    expect(parseAmount(text)).toBeNull());
});

describe('pay periods', () => {
  test('hourly uses the hours worked, not a fixed 40', () => {
    expect(periodsPerYear('hour', 40)).toBe(2080);
    expect(periodsPerYear('hour', 25)).toBe(1300);
  });
});

describe('multiple jobs', () => {
  const job = (amount: number, extra: Partial<Job> = {}): Job => ({
    id: String(amount), amount, period: 'year', hoursPerWeek: 40, weeksPerYear: 52, ...extra,
  });
  const none = { hasStudentLoan: false, kiwiSaverRate: 0 };

  test('student loan is optional, and uses the threshold once', () => {
    const jobs = [job(70000), job(20000)];
    expect(calculateMultipleIncome(jobs, none).total.studentLoan).toBe(0);
    expect(calculateMultipleIncome(jobs, { ...none, hasStudentLoan: true }).total.studentLoan).toBeCloseTo(7904.64, 2);
  });

  test('second job uses the code for the total income, with the year-end difference', () => {
    const result = calculateMultipleIncome([job(10000), job(60000)], none);
    expect(result.jobs.map((j) => j.taxCode)).toEqual(['M', 'SH']);
    expect(result.total.tax).toBeCloseTo(19050, 2); // 1,050 + 18,000
    expect(result.taxDue).toBeCloseTo(13220.5, 2);
    expect(result.yearEndDifference).toBeCloseTo(5829.5, 2);
  });

  test('part-year work counts only the weeks worked', () => {
    const result = calculateMultipleIncome([job(30, { period: 'hour', weeksPerYear: 26 })], none);
    expect(result.total.gross).toBeCloseTo(31200, 2);
    // Taxed per pay as if on $62,400 a year: 10,940.50 / 2
    expect(result.total.tax).toBeCloseTo(5470.25, 2);
    expect(result.yearEndDifference).toBeCloseTo(5470.25 - 4368, 2);
  });

  test('flags ACC charged above the annual cap', () =>
    expect(calculateMultipleIncome([job(150000), job(50000)], none).accOverpaid).toBeCloseTo(3500 - 2741.22, 2));
});

describe('student loan projection', () => {
  test('last repayment is only what is left', () => {
    // 12% of (50,000 - 24,128) = 3,104.64 a year
    const { rows, paidOff } = projectLoan(7000, 50000, 0);
    expect(paidOff).toBe(true);
    expect(rows.map((r) => Math.round(r.repayment * 100) / 100)).toEqual([3104.64, 3104.64, 790.72]);
  });
  test('says when the loan is never repaid', () => expect(projectLoan(7000, 20000, 0).paidOff).toBe(false));
});

test('band labels read naturally', () => {
  expect(describeBands(CURRENT_RATES.incomeTax).map((b) => b.label)).toEqual([
    '$0 – $15,600', '$15,601 – $53,500', '$53,501 – $78,100', '$78,101 – $180,000', '$180,001 and over',
  ]);
  expect(money(1234.5, true)).toBe('$1,234.50');
});
