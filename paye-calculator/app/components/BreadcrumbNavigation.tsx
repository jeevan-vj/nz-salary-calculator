'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

const pathMapping: Record<string, string> = {
  '/': 'Home',
  '/paye-calculator': 'PAYE Calculator',
  '/multiple-income': 'Multiple Income Calculator',
  '/salary-guide': 'Salary Guide',
  '/hourly-rate-calculator': 'Hourly Rate Calculator',
  '/kiwisaver-calculator': 'KiwiSaver Calculator',
  '/student-loan-calculator': 'Student Loan Calculator',
  '/student-loan-repayment': 'Student Loan Repayment Guide',
  '/tax-brackets-nz-2026': 'NZ Tax Brackets 2026',
  '/kiwisaver-guide': 'KiwiSaver Guide',
  '/cost-of-living-calculator': 'Cost of Living Calculator',
};

export default function BreadcrumbNavigation() {
  const pathname = usePathname();
  
  // Don't show breadcrumbs on homepage
  if (pathname === '/') return null;
  
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Home', href: '/' }
  ];
  
  // Add current page
  const currentPageLabel = pathMapping[pathname] || pathname.replace('/', '').replace('-', ' ');
  breadcrumbItems.push({ label: currentPageLabel });
  
  return (
    <nav className="mx-auto max-w-6xl px-4 pt-4" aria-label="Breadcrumb">
      <div>
        <ol className="flex items-center space-x-2 text-sm">
          {breadcrumbItems.map((item, index) => (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <svg
                  className="mr-2 h-4 w-4 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
              {item.href ? (
                <Link
                  href={item.href}
                  className="link"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-muted-foreground" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
