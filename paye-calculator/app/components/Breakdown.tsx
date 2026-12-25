import type { PayResult } from '../utils/taxCalculator';
import { money, percent } from '../utils/format';

interface BreakdownProps {
  result: PayResult;
  /** Divide annual figures by this to get the period shown. */
  divisor?: number;
  caption: string;
}

/** One bar showing where gross pay goes, and the table that names and measures each part. */
export default function Breakdown({ result, divisor = 1, caption }: BreakdownProps) {
  const rows = [
    { label: 'Take-home pay', value: result.net, color: 'var(--series-1)' },
    { label: 'Income tax', value: result.tax, color: 'var(--series-2)' },
    { label: 'ACC levy', value: result.acc, color: 'var(--series-3)' },
    { label: 'KiwiSaver', value: result.kiwiSaver, color: 'var(--series-4)' },
    { label: 'Student loan', value: result.studentLoan, color: 'var(--series-5)' },
  ].filter((row, i) => i < 3 || row.value > 0);
  const share = (value: number) => (result.gross > 0 ? value / result.gross : 0);
  const [net, ...deductions] = rows;

  const renderRow = (row: (typeof rows)[number], minus: boolean) => (
    <tr key={row.label} className="border-t border-border">
      <th scope="row" className="py-2.5 text-left font-normal">
        <span aria-hidden className="mr-2.5 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: row.color }} />
        {row.label}
      </th>
      <td className="py-2.5 text-right text-muted-foreground">{percent(share(row.value))}</td>
      <td className="py-2.5 text-right">{minus && row.value > 0 ? '−' : ''}{money(row.value / divisor, true)}</td>
    </tr>
  );

  return (
    <div>
      <div aria-hidden className="mb-4 flex h-6 gap-0.5 overflow-hidden rounded">
        {rows.filter((row) => row.value > 0).map((row) => (
          <div
            key={row.label}
            title={`${row.label}: ${money(row.value / divisor, true)} (${percent(share(row.value))})`}
            className="min-w-[3px] transition-[flex-grow] duration-300 motion-reduce:transition-none"
            style={{ flex: `${share(row.value)} 0 0`, background: row.color }}
          />
        ))}
      </div>
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead className="sr-only">
          <tr><th>Item</th><th>Share of gross pay</th><th>Amount</th></tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="pb-2.5 text-left font-normal">Gross pay</th>
            <td />
            <td className="pb-2.5 text-right">{money(result.gross / divisor, true)}</td>
          </tr>
          {deductions.map((row) => renderRow(row, true))}
        </tbody>
        <tfoot className="font-semibold [&_th]:font-semibold">{renderRow(net, false)}</tfoot>
      </table>
    </div>
  );
}
