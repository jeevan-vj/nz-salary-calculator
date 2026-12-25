import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NZ Cost of Living Calculator | Compare Salaries Between Cities',
  description: 'Get a rough idea of the salary you would need to keep the same buying power in another New Zealand city.',
  alternates: {
    canonical: 'https://nzsalarycalculator.iamjeevan.com/cost-of-living-calculator',
  },
};

export default function CostOfLivingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
