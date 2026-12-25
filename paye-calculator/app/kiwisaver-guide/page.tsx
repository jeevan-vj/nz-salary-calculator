import type { Metadata } from "next";
import Link from "next/link";
import { money } from "../utils/format";
import { CURRENT_RATES } from "../utils/taxRates";

export const metadata: Metadata = {
  title: "KiwiSaver Guide NZ 2026/2027 | Rates, Employer Match, Government Contribution",
  description:
    "Understand KiwiSaver contribution rates, employer match, and government contribution rules for NZ in 2026/2027.",
  alternates: {
    canonical: "https://nzsalarycalculator.iamjeevan.com/kiwisaver-guide",
  },
};

export default function KiwiSaverGuidePage() {
  const { employeeRates, defaultRate, temporaryRate, employerMinimum, government } = CURRENT_RATES.kiwiSaver;
  return (
    <div className="page">
      <h1 className="page-title">KiwiSaver guide {CURRENT_RATES.label}</h1>
      <p className="page-intro">What you, your employer and the government put in.</p>
      <article className="article mt-6">
        <table>
          <tbody>
            <tr><td>Default employee rate</td><td>{defaultRate}%</td></tr>
            <tr><td>Other employee rates</td><td>{employeeRates.filter((r) => r !== defaultRate).map((r) => `${r}%`).join(", ")}</td></tr>
            <tr><td>Temporary lower rate</td><td>{temporaryRate}%, by applying to Inland Revenue</td></tr>
            <tr><td>Minimum employer rate</td><td>{employerMinimum}%</td></tr>
            <tr><td>Most the government adds</td><td>{money(government.max, true)} a year</td></tr>
          </tbody>
        </table>

        <h2>What changed</h2>
        <ul>
          <li>
            <strong>1 April 2026:</strong> the default rate for employees and employers rose from 3% to 3.5%.
            Employers must now also contribute for eligible 16 and 17 year olds.
          </li>
          <li>
            <strong>1 July 2025:</strong> the government contribution halved to 25 cents per dollar, and stopped for
            people with taxable income over {money(government.incomeCap)}.
          </li>
          <li><strong>1 April 2028:</strong> the default rate is due to rise to 4%.</li>
        </ul>

        <h2>Staying on 3%</h2>
        <p>
          You can apply to Inland Revenue for a temporary rate of {temporaryRate}%, for up to 12 months at a time. Your
          employer can match the lower rate while you&apos;re on it.
        </p>

        <h2>Getting the full government contribution</h2>
        <p>
          Contribute at least {money(government.max / government.matchRate, true)} between 1 July and 30 June. Employer
          contributions don&apos;t count towards this.
        </p>
      </article>
      <Link href="/kiwisaver-calculator" className="btn-primary mt-6">Work out your contributions</Link>
    </div>
  );
}
