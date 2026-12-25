'use client';

import { useEffect, useId, useState } from 'react';
import { Bookmark, Check, Link2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  bracketBreakdown, calculatePay, fullTaxCode, getTaxCode, kiwiSaverContributions, PayPeriod,
  periodsPerYear, TAX_CODES, TaxCode,
} from '../utils/taxCalculator';
import { CURRENT_RATES } from '../utils/taxRates';
import { money, percent } from '../utils/format';
import { parseAmount } from '../utils/salaryParser';
import Breakdown from './Breakdown';
import { AmountField, CheckField, KiwiSaverPicker, NumberField, PERIOD_LABELS, PeriodPicker } from './fields';

interface Inputs {
  amount: string;
  period: PayPeriod;
  hours: number;
  taxCode: TaxCode;
  studentLoan: boolean;
  kiwiSaver: number;
}

const DEFAULTS: Inputs = {
  amount: '70,000',
  period: 'year',
  hours: 40,
  taxCode: 'M',
  studentLoan: false,
  kiwiSaver: CURRENT_RATES.kiwiSaver.defaultRate,
};

const PERIODS = Object.keys(PERIOD_LABELS) as PayPeriod[];
const KIWISAVER_RATES = [0, CURRENT_RATES.kiwiSaver.temporaryRate, ...CURRENT_RATES.kiwiSaver.employeeRates];
const RAISES = [3, 5, 10, 20];
const STORAGE_KEY = 'nz-pay-saved';
const MAX_SAVED = 5;

/** Reads untrusted values (a shared link or storage), falling back to defaults field by field. */
function toInputs(get: (key: string) => string | null, defaults: Inputs): Inputs {
  const amount = get('amount') ?? '';
  const hours = Number(get('hours'));
  const kiwiSaver = get('kiwiSaver');
  return {
    amount: parseAmount(amount) === null ? defaults.amount : amount,
    period: PERIODS.find((p) => p === get('period')) ?? defaults.period,
    hours: hours > 0 && hours <= 100 ? hours : defaults.hours,
    taxCode: TAX_CODES.find((c) => c.code === get('taxCode'))?.code ?? defaults.taxCode,
    studentLoan: get('studentLoan') === 'true',
    kiwiSaver: kiwiSaver === null ? defaults.kiwiSaver : KIWISAVER_RATES.find((r) => r === Number(kiwiSaver)) ?? defaults.kiwiSaver,
  };
}

function calculate(inputs: Inputs) {
  const code = getTaxCode(inputs.taxCode);
  const annualGross = (parseAmount(inputs.amount) ?? 0) * periodsPerYear(inputs.period, inputs.hours);
  const kiwiSaverRate = code.canHaveKiwiSaver ? inputs.kiwiSaver : 0;
  const hasStudentLoan = code.canHaveStudentLoan && inputs.studentLoan;
  const pay = (gross: number) => calculatePay({ annualGross: gross, taxCode: inputs.taxCode, hasStudentLoan, kiwiSaverRate });
  return { code, annualGross, kiwiSaverRate, hasStudentLoan, pay, result: pay(annualGross) };
}

function describe(inputs: Inputs): string {
  const { hasStudentLoan, kiwiSaverRate } = calculate(inputs);
  const hours = inputs.period === 'hour' ? `, ${inputs.hours} hrs` : '';
  return `$${inputs.amount.replace('$', '')} per ${inputs.period}${hours} · ${fullTaxCode(inputs.taxCode, hasStudentLoan)} · KiwiSaver ${kiwiSaverRate}%`;
}

export default function PayCalculator({ defaults }: { defaults?: Partial<Inputs> }) {
  const [inputs, setInputs] = useState<Inputs>({ ...DEFAULTS, ...defaults });
  const [view, setView] = useState<PayPeriod>('fortnight');
  const [raise, setRaise] = useState(5);
  const [saved, setSaved] = useState<Inputs[]>([]);
  const [copied, setCopied] = useState(false);
  const ids = useId();

  const set = <K extends keyof Inputs>(key: K, value: Inputs[K]) => setInputs((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    // Shared links use the #fragment, which browsers never send to a server.
    if (window.location.hash.includes('amount=')) {
      const params = new URLSearchParams(window.location.hash.slice(1));
      setInputs(toInputs((key) => params.get(key), DEFAULTS));
      window.history.replaceState(null, '', window.location.pathname);
    }
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (Array.isArray(stored)) {
        setSaved(stored.slice(0, MAX_SAVED).map((item) =>
          toInputs((key) => (item?.[key] === undefined ? null : String(item[key])), DEFAULTS)));
      }
    } catch {
      // Storage is blocked or corrupt: start with nothing saved.
    }
  }, []);

  const updateSaved = (next: Inputs[]) => {
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked: the list still works until the page closes.
    }
  };

  const copyLink = async () => {
    const params = new URLSearchParams(Object.entries(inputs).map(([k, v]) => [k, String(v)]));
    const url = `${window.location.origin}/#${params}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const { code, annualGross, kiwiSaverRate, hasStudentLoan, pay, result } = calculate(inputs);
  const divisor = (period: PayPeriod) => periodsPerYear(period, inputs.hours || 1);
  const net = (period: PayPeriod) => result.net / divisor(period);
  const afterRaise = pay(annualGross * (1 + raise / 100));
  const extraGross = afterRaise.gross - result.gross;
  const extraNet = afterRaise.net - result.net;
  const employer = kiwiSaverContributions(annualGross, kiwiSaverRate);
  const slices = bracketBreakdown(annualGross).filter((slice) => slice.amount > 0);
  const { ietc } = CURRENT_RATES;
  const mayGetCredit = inputs.taxCode === 'M' && annualGross >= ietc.from && annualGross < ietc.to;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-6">
      <section aria-label="Your pay" className="card space-y-5">
        <AmountField label="Your pay before tax" value={inputs.amount} onChange={(v) => set('amount', v)} large />
        <PeriodPicker value={inputs.period} onChange={(v) => set('period', v)} />
      </section>

      <section aria-label="Take-home pay" className="card flex flex-col justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Take-home pay per {view}</p>
          <p className="mt-1 text-5xl font-bold tracking-tight text-primary" data-testid="take-home">
            {money(net(view), true)}
          </p>
          <p aria-live="polite" className="sr-only">
            Take-home pay is {money(net(view), true)} per {view}
          </p>
        </div>
        <fieldset>
          <legend className="sr-only">Show take-home pay per</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {PERIODS.map((period) => (
              <label key={period} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${ids}-view`}
                  checked={view === period}
                  onChange={() => setView(period)}
                  className="peer sr-only"
                />
                <span className="block rounded-lg border border-border px-2.5 py-2 transition-colors hover:border-muted-foreground peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  <span className="block text-xs text-muted-foreground">{PERIOD_LABELS[period]}</span>
                  <span className="block text-sm font-semibold tabular-nums">{money(net(period), period === 'hour')}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-label="Your details" className="card space-y-5 self-start">
        <KiwiSaverPicker value={kiwiSaverRate} onChange={(v) => set('kiwiSaver', v)} />
        <CheckField
          label="I have a student loan"
          checked={hasStudentLoan}
          disabled={!code.canHaveStudentLoan}
          onChange={(v) => set('studentLoan', v)}
        />
        <div>
          <label htmlFor={`${ids}-code`} className="field-label">Tax code</label>
          <select
            id={`${ids}-code`}
            value={inputs.taxCode}
            onChange={(e) => set('taxCode', e.target.value as TaxCode)}
            className="field"
          >
            {([['main', 'Main job'], ['secondary', 'Second job'], ['special', 'Special cases']] as const).map(([group, label]) => (
              <optgroup key={group} label={label}>
                {TAX_CODES.filter((c) => c.group === group).map((c) => (
                  <option key={c.code} value={c.code}>
                    {fullTaxCode(c.code, inputs.studentLoan)}: {c.description}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {mayGetCredit && (
            <p className="mt-1.5 text-sm text-muted-foreground">
              Earning {money(ietc.from)} to {money(ietc.to)} without Working for Families or a benefit? You may
              qualify for the ME code, worth up to {money(ietc.amount)} a year.{' '}
              <button type="button" className="link" onClick={() => set('taxCode', 'ME')}>Try ME</button>
            </p>
          )}
          {!code.canHaveKiwiSaver && (
            <p className="mt-1.5 text-sm text-muted-foreground">KiwiSaver and student loans don&apos;t apply to this code.</p>
          )}
        </div>
        <NumberField label="Hours per week" value={inputs.hours} onChange={(v) => set('hours', v)} min={1} max={100} step={0.5} />
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            type="button"
            className="btn-quiet"
            disabled={annualGross === 0 || saved.length >= MAX_SAVED}
            onClick={() => updateSaved([...saved, inputs])}
          >
            <Bookmark aria-hidden className="h-4 w-4" /> Save to compare
          </button>
          <button type="button" className="btn-quiet" onClick={copyLink}>
            {copied ? <Check aria-hidden className="h-4 w-4" /> : <Link2 aria-hidden className="h-4 w-4" />}
            <span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span>
          </button>
        </div>
      </section>

      <div className="space-y-4 lg:space-y-6">
        <section className="card">
          <h2 className="card-title">Where your pay goes, per {view}</h2>
          <Breakdown result={result} divisor={divisor(view)} caption={`Pay breakdown per ${view}`} />
          {kiwiSaverRate > 0 && (
            <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
              Your employer also adds at least {money(employer.employerNet / divisor(view), true)} to your KiwiSaver
              per {view}, after tax.
            </p>
          )}
        </section>

        {saved.length > 0 && (
          <section className="card">
            <h2 className="card-title">Saved to compare</h2>
            <ul>
              {saved.map((item, i) => {
                const itemNet = calculate(item).result.net / periodsPerYear(view, item.hours || 1);
                const difference = itemNet - net(view);
                return (
                  <li key={i} className="flex items-center gap-3 border-t border-border py-2 first:border-0">
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setInputs(item)}>
                      <span className="block font-semibold tabular-nums">{money(itemNet, true)} per {view}</span>
                      <span className="link block text-sm">{describe(item)}</span>
                    </button>
                    <span className="text-sm tabular-nums text-muted-foreground">
                      {Math.abs(difference) < 0.005 ? 'Same' : `${difference > 0 ? '+' : '−'}${money(Math.abs(difference), true)}`}
                    </span>
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Remove ${describe(item)}`}
                      onClick={() => updateSaved(saved.filter((_, index) => index !== i))}
                    >
                      <Trash2 aria-hidden className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="card">
          <h2 className="card-title">What would a pay rise give you?</h2>
          <div className="mb-3 flex flex-wrap gap-2">
            {RAISES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={raise === value}
                onClick={() => setRaise(value)}
                className={cn('btn-quiet', raise === value && 'border-primary bg-primary/10 font-semibold')}
              >
                +{value}%
              </button>
            ))}
          </div>
          <p className="text-sm">
            A {raise}% rise adds {money(extraGross)} a year before tax. You keep{' '}
            <strong>{money(extraNet)} a year</strong>, or {money(extraNet / divisor(view), true)} per {view}.
          </p>
        </section>

        <section className="card">
          <h2 className="card-title">How your income tax is worked out</h2>
          {code.flatRate !== undefined ? (
            <p className="text-sm">
              Code {fullTaxCode(inputs.taxCode, hasStudentLoan)} uses a flat {percent(code.flatRate)} on every dollar:{' '}
              {money(result.tax)} a year.
            </p>
          ) : (
            <table className="w-full text-sm tabular-nums">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="pb-2 text-left font-normal">Rate</th>
                  <th className="pb-2 text-right font-normal">Income taxed</th>
                  <th className="pb-2 text-right font-normal">Tax per year</th>
                </tr>
              </thead>
              <tbody>
                {slices.map((slice) => (
                  <tr key={slice.rate} className="border-t border-border">
                    <td className="py-2">{percent(slice.rate)}</td>
                    <td className="py-2 text-right">{money(slice.amount)}</td>
                    <td className="py-2 text-right">{money(slice.tax, true)}</td>
                  </tr>
                ))}
                {result.credit > 0 && (
                  <tr className="border-t border-border">
                    <td className="py-2" colSpan={2}>Independent earner tax credit</td>
                    <td className="py-2 text-right">−{money(result.credit, true)}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="border-t border-border font-semibold">
                  <td className="py-2" colSpan={2}>Average rate {percent(annualGross > 0 ? result.tax / annualGross : 0, 1)}</td>
                  <td className="py-2 text-right">{money(result.tax, true)}</td>
                </tr>
              </tfoot>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
