import Link from 'next/link';
import KiwiSaverCalculator from '../components/KiwiSaverCalculator';
import { money, percent } from '../utils/format';
import { CURRENT_RATES } from '../utils/taxRates';

export default function KiwiSaverCalculatorPage() {
  const { government, employerMinimum } = CURRENT_RATES.kiwiSaver;
  return (
    <div className="page">
      <h1 className="page-title">KiwiSaver calculator</h1>
      <p className="page-intro mb-6">
        See what you, your employer and the government put into your KiwiSaver each year, using {CURRENT_RATES.label} rules.
      </p>

      <KiwiSaverCalculator />

      <article className="article mt-12">
        <h2>How contributions work</h2>
        <h3>Yours</h3>
        <p>
          Your contribution is a percentage of your pay before tax, but it comes out of your pay after tax. It
          doesn&apos;t reduce the income tax you pay.
        </p>
        <h3>Your employer&apos;s</h3>
        <p>
          Employers must add at least {employerMinimum}% of your pay before tax. Employer superannuation contribution
          tax (ESCT) comes off first, at a rate set by your pay and their contributions together. Some agreements
          include employer contributions in your total pay package, so check yours.
        </p>
        <h3>The government&apos;s</h3>
        <p>
          The government adds {Math.round(government.matchRate * 100)} cents for each dollar you put in, up to{' '}
          {money(government.max, true)} a year. To get all of it, contribute at least{' '}
          {money(government.max / government.matchRate, true)} between 1 July and 30 June. You can&apos;t get it if your
          taxable income is over {money(government.incomeCap)}.
        </p>
        <p>
          The {percent(CURRENT_RATES.kiwiSaver.defaultRate / 100)} default rises to 4% on 1 April 2028. Read
          the <Link href="/kiwisaver-guide" className="link">KiwiSaver guide</Link> for more.
        </p>
      </article>
    </div>
  );
}
