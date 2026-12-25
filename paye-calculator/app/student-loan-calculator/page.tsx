'use client';

import { useState } from 'react';
import { AmountField, NumberField } from '../components/fields';
import { money, percent } from '../utils/format';
import { projectLoan } from '../utils/studentLoan';
import { parseAmount } from '../utils/salaryParser';
import { calculatePay } from '../utils/taxCalculator';
import { CURRENT_RATES } from '../utils/taxRates';

export default function StudentLoanCalculatorPage() {
  const [balance, setBalance] = useState('35,000');
  const [income, setIncome] = useState('80,000');
  const [growth, setGrowth] = useState(3);

  const startingBalance = parseAmount(balance) ?? 0;
  const startingIncome = parseAmount(income) ?? 0;
  const { rows, paidOff } = projectLoan(startingBalance, startingIncome, growth);
  const yearly = calculatePay({ annualGross: startingIncome, hasStudentLoan: true }).studentLoan;
  const { rate, threshold } = CURRENT_RATES.studentLoan;

  return (
    <div className="page">
      <h1 className="page-title">Student loan calculator</h1>
      <p className="page-intro">
        See how long your loan could take to repay from your pay. For people living in New Zealand, whose loans are
        interest-free.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-6">
        <section aria-label="Your loan" className="card space-y-5 self-start">
          <AmountField label="Loan balance" value={balance} onChange={setBalance} />
          <AmountField label="Yearly pay before tax" value={income} onChange={setIncome} />
          <NumberField label="Pay rise each year (%)" value={growth} onChange={setGrowth} max={20} step={0.5} />
        </section>

        <section aria-label="Results" className="card">
          <p className="text-sm font-medium text-muted-foreground">Time to repay</p>
          <p className="mt-1 text-5xl font-bold tracking-tight text-primary" data-testid="payoff">
            {startingBalance === 0 ? '–' : paidOff ? `${rows.length} ${rows.length === 1 ? 'year' : 'years'}` : 'Over 40 years'}
          </p>
          <p className="mt-4 text-sm">
            You&apos;d repay {money(yearly)} in the first year, or {money(yearly / 26, true)} a fortnight. That&apos;s{' '}
            {percent(rate)} of everything you earn over {money(threshold)}.
          </p>
          {startingIncome > 0 && yearly === 0 && (
            <p className="mt-3 text-sm">You don&apos;t have to make repayments while you earn less than that.</p>
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            This keeps the {CURRENT_RATES.label} threshold for every year and assumes one job. Extra payments would
            clear the loan sooner.
          </p>
        </section>

        {rows.length > 0 && (
          <section className="card overflow-x-auto lg:col-span-2">
            <h2 className="card-title">Year by year</h2>
            <table className="w-full whitespace-nowrap text-sm tabular-nums">
              <thead className="text-muted-foreground">
                <tr>
                  {['Year', 'Pay', 'Repaid', 'Balance'].map((heading, i) => (
                    <th key={heading} className={`pb-2 font-normal ${i ? 'text-right' : 'text-left'}`}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="py-2">{i + 1}</td>
                    <td className="py-2 text-right">{money(row.income)}</td>
                    <td className="py-2 text-right">{money(row.repayment)}</td>
                    <td className="py-2 text-right">{money(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}
