import type { Metadata } from "next";
import Link from "next/link";
import BracketTable from "../components/BracketTable";
import { money, percent } from "../utils/format";
import { bracketBreakdown, incomeTax } from "../utils/taxCalculator";
import { CURRENT_RATES } from "../utils/taxRates";

const EXAMPLE = 80000;

export const metadata: Metadata = {
  title: "NZ Tax Brackets 2026/2027 | PAYE Rates and Examples",
  description:
    "Complete NZ tax bracket guide for 2026/2027. Understand PAYE rates, marginal tax, and take-home pay examples.",
  alternates: {
    canonical: "https://nzsalarycalculator.iamjeevan.com/tax-brackets-nz-2026",
  },
};

export default function TaxBracketsNz2026Page() {
  const slices = bracketBreakdown(EXAMPLE).filter((slice) => slice.amount > 0);
  const total = incomeTax(EXAMPLE);
  return (
    <div className="page">
      <h1 className="page-title">NZ tax brackets {CURRENT_RATES.label}</h1>
      <p className="page-intro">
        These rates apply from {CURRENT_RATES.startsOn} to {CURRENT_RATES.endsOn}. You pay each rate only on the
        income inside its band.
      </p>
      <article className="article mt-6">
        <BracketTable />
        <p>New Zealand has no tax-free amount: tax starts from the first dollar. ACC is charged on top of these rates.</p>

        <h2>Example: tax on {money(EXAMPLE)}</h2>
        <table>
          <thead>
            <tr><th>Income taxed</th><th>Rate</th><th>Tax</th></tr>
          </thead>
          <tbody>
            {slices.map((slice) => (
              <tr key={slice.rate}>
                <td>{money(slice.amount)}</td><td>{percent(slice.rate)}</td><td>{money(slice.tax, true)}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <td>{money(EXAMPLE)}</td><td>{percent(total / EXAMPLE, 1)} average</td><td>{money(total, true)}</td>
            </tr>
          </tbody>
        </table>
        <p>
          The top rate on this salary is {percent(slices[slices.length - 1].rate)}, but only the last{' '}
          {money(slices[slices.length - 1].amount)} is taxed at that rate.
        </p>
      </article>
      <Link href="/" className="btn-primary mt-6">Work out your take-home pay</Link>
    </div>
  );
}
