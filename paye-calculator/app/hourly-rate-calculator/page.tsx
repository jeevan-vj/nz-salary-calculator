import Link from 'next/link';
import PayCalculator from '../components/PayCalculator';
import { money } from '../utils/format';
import { calculatePay } from '../utils/taxCalculator';
import { CURRENT_RATES as R } from '../utils/taxRates';

const HOURS = [20, 30, 37.5, 40, 45];

export default function HourlyRateCalculatorPage() {
  const { adult, startingOut } = R.minimumWage;
  return (
    <div className="page">
      <h1 className="page-title">Hourly rate and minimum wage calculator</h1>
      <p className="page-intro mb-6">
        Turn an hourly rate into weekly, fortnightly and yearly take-home pay. It starts on the adult minimum wage,{' '}
        {money(adult, true)} an hour.
      </p>

      <PayCalculator defaults={{ amount: adult.toFixed(2), period: 'hour' }} />

      <article className="article mt-12">
        <h2>Minimum wage take-home pay</h2>
        <p>
          The adult minimum wage has been {money(adult, true)} an hour since {R.startsOn}. The starting-out and
          training rate is {money(startingOut, true)}. This table uses code M, with no student loan or KiwiSaver.
        </p>
        <table>
          <thead>
            <tr><th>Hours a week</th><th>Before tax, per year</th><th>Take-home, per year</th><th>Take-home, per week</th></tr>
          </thead>
          <tbody>
            {HOURS.map((hours) => {
              const { gross, net } = calculatePay({ annualGross: adult * hours * 52 });
              return (
                <tr key={hours}>
                  <td>{hours}</td><td>{money(gross)}</td><td>{money(net)}</td><td>{money(net / 52, true)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h2>Turning a salary into an hourly rate</h2>
        <p>
          Divide the yearly salary by the hours you work in a year: hours per week × 52. For example, $70,000 at 40
          hours a week is $70,000 ÷ 2,080, or {money(70000 / 2080, true)} an hour. At 37.5 hours a week it is{' '}
          {money(70000 / 1950, true)}.
        </p>

        <h2>Overtime and public holidays</h2>
        <p>
          New Zealand law doesn&apos;t set a higher rate for overtime. Any extra rate comes from your employment
          agreement. Whatever you agree, you must get at least the minimum wage for every hour worked.
        </p>
        <p>
          Public holidays are different: if you work on one, you must be paid at least time and a half for those
          hours. <a href="https://www.employment.govt.nz" className="link">Employment New Zealand</a> has the details.
        </p>
        <p>
          Have more than one job? Use the <Link href="/multiple-income" className="link">multiple income calculator</Link>.
        </p>
      </article>
    </div>
  );
}
