'use client';

import { useState } from 'react';
import { money, percent } from '../utils/format';
import { parseAmount } from '../utils/salaryParser';
import { kiwiSaverContributions } from '../utils/taxCalculator';
import { CURRENT_RATES } from '../utils/taxRates';
import { AmountField, Segmented } from './fields';

const { employeeRates, temporaryRate, defaultRate } = CURRENT_RATES.kiwiSaver;
const RATES = [temporaryRate, ...employeeRates];

export default function KiwiSaverCalculator() {
  const [salary, setSalary] = useState('70,000');
  const [rate, setRate] = useState(defaultRate);
  const gross = parseAmount(salary) ?? 0;
  const result = kiwiSaverContributions(gross, rate);
  const rows = [
    { label: `You (${rate}%)`, value: result.employee },
    { label: `Your employer, after ${percent(result.esctRate)} tax`, value: result.employerNet },
    { label: 'Government', value: result.government },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-6">
      <section aria-label="Your details" className="card space-y-5 self-start">
        <AmountField label="Your yearly pay before tax" value={salary} onChange={setSalary} large />
        <Segmented
          legend="Your contribution rate"
          options={RATES.map((value) => ({ value, label: `${value}%` }))}
          value={rate}
          onChange={setRate}
        />
        {rate === temporaryRate && (
          <p className="text-sm text-muted-foreground">
            {temporaryRate}% is a temporary rate you apply for. This assumes your employer matches it, which they are
            allowed to do.
          </p>
        )}
      </section>

      <section aria-label="Results" className="card">
        <p className="text-sm font-medium text-muted-foreground">Going into your KiwiSaver each year</p>
        <p className="mb-4 mt-1 text-5xl font-bold tracking-tight text-primary" data-testid="ks-total">{money(result.total)}</p>
        <table className="w-full text-sm tabular-nums">
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-border">
                <th scope="row" className="py-2.5 text-left font-normal">{row.label}</th>
                <td className="py-2.5 text-right">{money(row.value, true)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 border-t border-border pt-3 text-sm">
          Your take-home pay is {money(result.employee / 26, true)} a fortnight lower than without KiwiSaver.
        </p>
      </section>

      <section className="card overflow-x-auto lg:col-span-2">
        <h2 className="card-title">Compare rates</h2>
        <table className="w-full whitespace-nowrap text-sm tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              {['Rate', 'You', 'Employer', 'Government', 'Total'].map((heading, i) => (
                <th key={heading} className={`pb-2 font-normal ${i ? 'pl-3 text-right' : 'text-left'}`}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RATES.map((r) => {
              const row = kiwiSaverContributions(gross, r);
              return (
                <tr key={r} className={`border-t border-border ${r === rate ? 'font-semibold' : ''}`}>
                  <td className="py-2">{r}%</td>
                  {[row.employee, row.employerNet, row.government, row.total].map((value, i) => (
                    <td key={i} className="py-2 pl-3 text-right">{money(value)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
