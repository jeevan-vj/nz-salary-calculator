'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Breakdown from '../components/Breakdown';
import { AmountField, CheckField, KiwiSaverPicker, NumberField, PeriodPicker } from '../components/fields';
import type { Job } from '../types/income';
import { money } from '../utils/format';
import { calculateMultipleIncome } from '../utils/multipleIncomeTaxCalculator';
import { parseAmount } from '../utils/salaryParser';
import { fullTaxCode } from '../utils/taxCalculator';
import { CURRENT_RATES, MAX_ACC_LEVY } from '../utils/taxRates';

type JobInput = Omit<Job, 'amount'> & { amount: string };

const newJob = (id: string, amount: string): JobInput => ({
  id, amount, period: 'year', hoursPerWeek: 40, weeksPerYear: 52,
});

export default function MultipleIncomePage() {
  const [jobs, setJobs] = useState<JobInput[]>([newJob('1', '60,000'), newJob('2', '15,000')]);
  const [nextId, setNextId] = useState(3);
  const [hasStudentLoan, setHasStudentLoan] = useState(false);
  const [kiwiSaverRate, setKiwiSaverRate] = useState(CURRENT_RATES.kiwiSaver.defaultRate);

  const update = (id: string, changes: Partial<JobInput>) =>
    setJobs(jobs.map((job) => (job.id === id ? { ...job, ...changes } : job)));

  const { jobs: results, total, taxDue, yearEndDifference, accOverpaid } = calculateMultipleIncome(
    jobs.map((job) => ({ ...job, amount: parseAmount(job.amount) ?? 0 })),
    { hasStudentLoan, kiwiSaverRate },
  );
  const mainIsNotHighest = results.some((job) => job.gross > results[0].gross);

  return (
    <div className="page">
      <h1 className="page-title">Multiple income tax calculator</h1>
      <p className="page-intro">
        Add each job to see the tax code it should use, your combined take-home pay, and whether you&apos;re likely
        to owe tax or get a refund. Uses {CURRENT_RATES.label} rates.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-6">
        <div className="space-y-4">
          {jobs.map((job, i) => (
            <section key={job.id} aria-label={i === 0 ? 'Main job' : `Job ${i + 1}`} className="card space-y-4">
              <div className="flex min-h-11 items-center justify-between">
                <h2 className="text-lg">{i === 0 ? 'Main job' : `Job ${i + 1}`}</h2>
                <div className="flex items-center gap-1">
                  <span className="rounded bg-muted px-2 py-1 text-sm font-semibold">
                    {fullTaxCode(results[i].taxCode, hasStudentLoan)}
                  </span>
                  {i > 0 && (
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Remove job ${i + 1}`}
                      onClick={() => setJobs(jobs.filter((other) => other.id !== job.id))}
                    >
                      <Trash2 aria-hidden className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <AmountField label="Pay before tax" value={job.amount} onChange={(amount) => update(job.id, { amount })} />
              <PeriodPicker value={job.period} onChange={(period) => update(job.id, { period })} />
              {job.period !== 'year' && (
                <div className="grid grid-cols-2 gap-4">
                  {job.period === 'hour' && (
                    <NumberField label="Hours per week" value={job.hoursPerWeek} max={100} step={0.5} onChange={(hoursPerWeek) => update(job.id, { hoursPerWeek })} />
                  )}
                  <NumberField label="Weeks per year" value={job.weeksPerYear} max={52} onChange={(weeksPerYear) => update(job.id, { weeksPerYear })} />
                </div>
              )}
            </section>
          ))}
          <button
            type="button"
            className="btn-quiet w-full justify-center bg-card"
            onClick={() => {
              setJobs([...jobs, newJob(String(nextId), '')]);
              setNextId(nextId + 1);
            }}
          >
            <Plus aria-hidden className="h-4 w-4" /> Add another job
          </button>
          <section aria-label="Your details" className="card space-y-4">
            <KiwiSaverPicker value={kiwiSaverRate} onChange={setKiwiSaverRate} />
            <CheckField label="I have a student loan" checked={hasStudentLoan} onChange={setHasStudentLoan} />
          </section>
        </div>

        <div className="space-y-4 lg:space-y-6">
          <section className="card">
            <p className="text-sm font-medium text-muted-foreground">Take-home pay per year, all jobs</p>
            <p className="mb-6 mt-1 text-5xl font-bold tracking-tight text-primary" data-testid="take-home">{money(total.net)}</p>
            <Breakdown result={total} caption="Combined pay breakdown per year" />
          </section>

          <section className="card text-sm">
            <h2 className="card-title">At the end of the tax year</h2>
            <p className="mb-2 text-base font-semibold" data-testid="year-end">
              {Math.abs(yearEndDifference) < 1
                ? 'Your tax should be about right.'
                : yearEndDifference > 0
                  ? `You could get a refund of about ${money(yearEndDifference)}.`
                  : `You could owe about ${money(-yearEndDifference)}.`}
            </p>
            <p>
              Your employers would deduct {money(total.tax)} in income tax. The tax due on {money(total.gross)} is{' '}
              {money(taxDue)}.
            </p>
            {mainIsNotHighest && (
              <p className="mt-3">
                Your main job isn&apos;t your highest paid. Using code M for the highest-paid job usually gets your
                deductions closer to the right amount.
              </p>
            )}
            {accOverpaid >= 1 && (
              <p className="mt-3">
                Each employer charges ACC separately, so you&apos;d pay about {money(accOverpaid)} more than the{' '}
                {money(MAX_ACC_LEVY, true)} yearly maximum. Ask Inland Revenue about getting it back.
              </p>
            )}
            {hasStudentLoan && results[0].gross < CURRENT_RATES.studentLoan.threshold && results.length > 1 && (
              <p className="mt-3">
                Your main job is under the {money(CURRENT_RATES.studentLoan.threshold)} loan threshold, so you can
                apply to Inland Revenue for a special deduction rate on your other jobs.
              </p>
            )}
          </section>

          <section className="card overflow-x-auto">
            <h2 className="card-title">Each job, per year</h2>
            <table className="w-full whitespace-nowrap text-sm tabular-nums">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="pb-2 text-left font-normal">Job</th>
                  <th className="pb-2 text-right font-normal">Before tax</th>
                  <th className="pb-2 text-right font-normal">Income tax</th>
                  <th className="pb-2 text-right font-normal">Take-home</th>
                </tr>
              </thead>
              <tbody>
                {results.map((job, i) => (
                  <tr key={job.id} className="border-t border-border">
                    <td className="py-2">{i === 0 ? 'Main' : `Job ${i + 1}`} ({fullTaxCode(job.taxCode, hasStudentLoan)})</td>
                    <td className="py-2 text-right">{money(job.gross)}</td>
                    <td className="py-2 text-right">{money(job.tax)}</td>
                    <td className="py-2 text-right">{money(job.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}
