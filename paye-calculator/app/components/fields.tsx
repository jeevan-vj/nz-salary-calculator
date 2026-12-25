'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';
import type { PayPeriod } from '../utils/taxCalculator';
import { CURRENT_RATES } from '../utils/taxRates';
import { parseAmount } from '../utils/salaryParser';

const { employeeRates, temporaryRate } = CURRENT_RATES.kiwiSaver;

export const PERIOD_LABELS: Record<PayPeriod, string> = {
  year: 'Year',
  month: 'Month',
  fortnight: 'Fortnight',
  week: 'Week',
  hour: 'Hour',
};

interface AmountFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  large?: boolean;
}

/** Money input that accepts "70000", "$70,000", "70k" or "23.95". */
export function AmountField({ label, value, onChange, large }: AmountFieldProps) {
  const id = useId();
  const invalid = value.trim() !== '' && parseAmount(value) === null;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">$</span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={cn('field pl-7 tabular-nums', large && 'h-14 text-2xl font-semibold', invalid && 'border-destructive')}
        />
      </div>
      {invalid && (
        <p id={`${id}-error`} className="mt-1 text-sm text-destructive-text">
          Enter an amount like 70000, 70k or 23.95
        </p>
      )}
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  step?: number;
}

export function NumberField({ label, value, onChange, min = 0, max, step = 1 }: NumberFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value || ''}
        onChange={(e) => onChange(Math.min(max, Math.max(0, Number(e.target.value))))}
        className="field tabular-nums"
      />
    </div>
  );
}

interface SegmentedProps<T extends string | number> {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of radio buttons. Real radios, so arrow keys and screen readers work. */
export function Segmented<T extends string | number>({ legend, options, value, onChange }: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      <div className="flex rounded-lg bg-muted p-1">
        {options.map((option) => (
          <label key={option.value} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex h-10 items-center justify-center whitespace-nowrap rounded-md px-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground peer-checked:bg-card peer-checked:font-semibold peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PeriodPicker({ value, onChange }: { value: PayPeriod; onChange: (p: PayPeriod) => void }) {
  const options = (Object.keys(PERIOD_LABELS) as PayPeriod[]).map((p) => ({ value: p, label: PERIOD_LABELS[p] }));
  return <Segmented legend="Paid per" options={options} value={value} onChange={onChange} />;
}

export function KiwiSaverPicker({ value, onChange }: { value: number; onChange: (rate: number) => void }) {
  const options = [
    { value: 0, label: 'None' },
    ...[temporaryRate, ...employeeRates].map((rate) => ({ value: rate, label: `${rate}%` })),
  ];
  return (
    <div>
      <Segmented legend="KiwiSaver" options={options} value={value} onChange={onChange} />
      {value === temporaryRate && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          {temporaryRate}% is a temporary rate. You apply to IRD for it, and it lasts up to 12 months.
        </p>
      )}
    </div>
  );
}

interface CheckFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function CheckField({ label, checked, onChange, disabled }: CheckFieldProps) {
  return (
    <label className={cn('flex min-h-11 items-center gap-3 text-sm font-medium', disabled ? 'opacity-50' : 'cursor-pointer')}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 rounded accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {label}
    </label>
  );
}
