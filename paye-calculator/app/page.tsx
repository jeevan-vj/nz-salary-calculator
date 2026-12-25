import type { Metadata } from 'next';
import Link from 'next/link';
import BracketTable from './components/BracketTable';
import Faq from './components/Faq';
import PayCalculator from './components/PayCalculator';
import { money, percent } from './utils/format';
import { calculatePay } from './utils/taxCalculator';
import { CURRENT_RATES as R, MAX_ACC_LEVY, MEDIAN_EARNINGS } from './utils/taxRates';

export const metadata: Metadata = {
  alternates: { canonical: 'https://nzsalarycalculator.iamjeevan.com' },
};

const EXAMPLE_SALARIES = [50000, 60000, 70000, 80000, 100000, 120000, 150000];

const { kiwiSaver, studentLoan, acc } = R;
const rateList = `${kiwiSaver.employeeRates.slice(0, -1).map((r) => `${r}%`).join(', ')} or ${kiwiSaver.employeeRates.at(-1)}%`;

const faq = [
  {
    question: 'How accurate is this calculator?',
    answer: `It uses Inland Revenue's rates for the ${R.label} tax year. Your payslip can differ slightly, because payroll systems round each pay and may include allowances, leave or other deductions.`,
  },
  {
    question: 'What is PAYE?',
    answer: `PAYE (pay as you earn) is the income tax and ACC earners' levy your employer takes from each pay and sends to Inland Revenue. Income tax rates run from ${percent(R.incomeTax[0].rate)} to ${percent(R.incomeTax[R.incomeTax.length - 1].rate)}, and each rate applies only to the income inside its band.`,
  },
  {
    question: 'Which KiwiSaver rates can I choose?',
    answer: `You can contribute ${rateList} of your pay before tax. The default went up to ${kiwiSaver.defaultRate}% on 1 April 2026. You can apply to Inland Revenue to stay on ${kiwiSaver.temporaryRate}% for up to 12 months. Employers must contribute at least ${kiwiSaver.employerMinimum}%, but can match the ${kiwiSaver.temporaryRate}% rate if you are on it.`,
  },
  {
    question: 'How are student loan repayments worked out?',
    answer: `In your main job you repay ${percent(studentLoan.rate)} of everything over ${money(studentLoan.threshold)} a year (${money(studentLoan.weeklyThreshold)} a week). In a second job you repay ${percent(studentLoan.rate)} from the first dollar.`,
  },
  {
    question: "What is the ACC earners' levy?",
    answer: `It pays for cover for injuries outside work. The levy is ${percent(acc.rate)} of your earnings up to ${money(acc.maxEarnings)}, so the most you can pay is ${money(MAX_ACC_LEVY, true)} a year.`,
  },
  {
    question: 'Which tax code should I use?',
    answer: `Use M for your main job, or ME if you qualify for the independent earner tax credit. Add SL if you have a student loan, such as M SL. A second job uses SB, S, SH, ST or SA, depending on your total income from all jobs. If you have a tailored tax code (STC), use the rate on your Inland Revenue certificate instead of this calculator.`,
  },
  {
    question: 'Is my salary information private?',
    answer: `The calculation runs in your browser, and we don't send your salary anywhere. Saved results stay on your device. If you copy a link, your figures are in that link, so anyone you give it to can see them. The site uses analytics and advertising services that record page visits.`,
  },
];

export default function Home() {
  return (
    <div className="page">
      <header className="mb-6">
        <h1 className="page-title">NZ salary calculator</h1>
        <p className="page-intro">
          Your take-home pay after PAYE, ACC, KiwiSaver and student loan, using {R.label} rates.
        </p>
      </header>

      <PayCalculator />

      <section className="article mt-12">
        <h2>Take-home pay for common salaries</h2>
        <p>
          Code M, no student loan, {kiwiSaver.defaultRate}% KiwiSaver. The median wage is {money(MEDIAN_EARNINGS.weekly)} a
          week before tax, about {money(MEDIAN_EARNINGS.weekly * 52)} a year (Stats NZ, {MEDIAN_EARNINGS.period}). See
          the <Link href="/salary-guide" className="link">salary guide</Link> for more.
        </p>
        <table>
          <thead>
            <tr><th>Salary</th><th>Per year</th><th>Per fortnight</th><th>Per week</th></tr>
          </thead>
          <tbody>
            {EXAMPLE_SALARIES.map((salary) => {
              const { net } = calculatePay({ annualGross: salary, kiwiSaverRate: kiwiSaver.defaultRate });
              return (
                <tr key={salary}>
                  <td>{money(salary)}</td><td>{money(net)}</td><td>{money(net / 26)}</td><td>{money(net / 52)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h2>{R.label} tax brackets</h2>
        <p>
          You pay each rate only on the income inside its band, so moving into a higher bracket never lowers your
          take-home pay. <Link href="/tax-brackets-nz-2026" className="link">See a worked example</Link>.
        </p>
        <BracketTable />
      </section>

      <Faq items={faq} />
    </div>
  );
}
