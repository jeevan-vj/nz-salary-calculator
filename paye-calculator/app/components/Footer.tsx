import Link from 'next/link';
import { CURRENT_RATES } from '../utils/taxRates';

const columns = [
  {
    title: 'Calculators',
    links: [
      { href: '/', label: 'PAYE calculator' },
      { href: '/multiple-income', label: 'Multiple income' },
      { href: '/hourly-rate-calculator', label: 'Hourly rate and minimum wage' },
      { href: '/kiwisaver-calculator', label: 'KiwiSaver' },
      { href: '/student-loan-calculator', label: 'Student loan' },
      { href: '/cost-of-living-calculator', label: 'Cost of living' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { href: '/salary-guide', label: 'Average salary NZ' },
      { href: '/tax-brackets-nz-2026', label: 'NZ tax brackets' },
      { href: '/kiwisaver-guide', label: 'KiwiSaver guide' },
      { href: '/student-loan-repayment', label: 'Student loan repayments' },
      { href: '/salary-guide#teacher-salary-nz', label: 'Teacher salary NZ' },
      { href: '/salary-guide#truck-driver-salary-nz', label: 'Truck driver salary NZ' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm space-y-3 text-muted-foreground">
          <p className="font-semibold text-foreground">NZ Salary Calculator</p>
          <p>
            Rates for the {CURRENT_RATES.label} tax year, {CURRENT_RATES.startsOn} to {CURRENT_RATES.endsOn}.
          </p>
          <p>
            Results are estimates, not tax advice. This site isn&apos;t run by Inland Revenue. Check your own
            situation at{' '}
            <a href="https://www.ird.govt.nz" target="_blank" rel="noopener noreferrer" className="link">ird.govt.nz</a>.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="mb-2 font-semibold">{column.title}</p>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="block py-1.5 text-muted-foreground hover:text-foreground hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
