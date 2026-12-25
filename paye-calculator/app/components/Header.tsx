'use client';

import { useState } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Menu, Moon, Sun, X } from 'lucide-react';

const navigationItems = [
  { href: '/', label: 'Calculator' },
  { href: '/multiple-income', label: 'Multiple Income' },
  { href: '/hourly-rate-calculator', label: 'Hourly Rate' },
  { href: '/kiwisaver-calculator', label: 'KiwiSaver' },
  { href: '/student-loan-calculator', label: 'Student Loan' },
  { href: '/cost-of-living-calculator', label: 'Cost of Living' },
  { href: '/salary-guide', label: 'Salary Guide' },
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const isCurrent = (href: string) => pathname === href;

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn-icon"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? <Moon aria-hidden className="h-5 w-5" /> : <Sun aria-hidden className="h-5 w-5" />}
    </button>
  );

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold">
          <Image src="/icon-192x192.svg" alt="" width={32} height={32} priority />
          NZ Salary Calculator
        </Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className="rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-primary"
            >
              {item.label}
            </Link>
          ))}
          {themeButton}
        </nav>

        <div className="flex lg:hidden">
          {themeButton}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="btn-icon"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Menu"
          >
            {isMenuOpen ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-border p-2 lg:hidden">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMenuOpen(false)}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className="block rounded-lg px-3 py-3 hover:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
