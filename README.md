# NZ Salary Calculator

A modern web application for calculating New Zealand salary tax deductions and take-home pay.

## Features

- Real-time PAYE tax calculations
- Support for different pay periods (weekly, fortnightly, monthly, yearly)
- KiwiSaver contribution calculator
- Student loan repayment calculator
- ACC levy calculations
- Compare saved scenarios and share a link
- Dark/Light theme support
- Mobile-responsive design
- SEO optimized with meta tags and sitemap
- Accessibility compliant

## Tech Stack

- **Framework**: Next.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **SEO**: Dynamic meta tags, Sitemap generation

## Tax Calculations

Every rate, threshold and cap lives in `paye-calculator/app/utils/taxRates.ts`, which is used by
both the calculators and the page copy. Current tax year: 2026/27.

To update for a new tax year (from 1 April):

1. Add the new year's rates to `taxRates.ts` and point `CURRENT_RATES` at them.
2. Update the hand-worked figures in `taxCalculator.test.ts` and run `npm test`.
3. Search `app/` for the old year in page titles and metadata.

## Development

1. Clone the repository
2. Install dependencies:

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

## Roadmap

### Enhanced Tax Scenarios
- [ ] Multiple income sources calculator
- [ ] Secondary tax rate calculations
- [ ] Overtime and holiday pay calculations
- [ ] Tax credit calculations
- [ ] Different tax years comparison
- [ ] Contractor vs. employee comparison tool
- [ ] Dividend and investment income integration

### Advanced Salary Analysis
- [ ] Salary comparison with industry averages
- [ ] Cost of living adjustments by region
- [ ] Inflation impact calculator
- [ ] Saving goals calculator
- [ ] Net worth tracker
- [ ] Salary progression simulator
- [ ] Take-home pay optimization recommendations
- [ ] International income tax comparison
- [ ] Retirement planning with current salary

### KiwiSaver Enhancements
- [ ] KiwiSaver growth projections
- [ ] Employer contribution calculator
- [ ] First home withdrawal calculator
- [ ] Different fund type comparisons
- [ ] Government contribution calculations
- [ ] Custom contribution scenarios
- [ ] Fee impact analysis
- [ ] Retirement income projections
- [ ] Portfolio allocation optimization

### Export & Reporting
- [ ] PDF report generation
- [ ] Email results functionality
- [ ] Save calculations history
- [ ] Compare multiple scenarios
- [ ] Data export in CSV/Excel
- [ ] Scenario tagging and organization
- [ ] Financial year planning calendar
- [ ] Automated regular reports

### Visualization Improvements
- [ ] User Preferences
- [ ] Save favorite calculations
- [ ] Custom tax scenarios
- [ ] Personalized dashboard
- [ ] User accounts integration
- [ ] Calculation history
- [ ] Interactive tax breakdown explorer
- [ ] Income growth trajectory charts
- [ ] Purchasing power visualization
- [ ] Marginal tax rate analyzer
- [ ] "Where your money goes" treemap
- [ ] Time-to-financial-goal projections
- [ ] Savings impact simulator

### Mobile & Accessibility
- [ ] Screen reader optimizations
- [ ] Keyboard navigation
- [ ] High contrast mode
- [ ] Font size controls
- [ ] ARIA labels enhancement
- [ ] Voice-guided calculations
- [ ] One-handed mobile operation mode
- [ ] Simplified view for seniors
- [ ] Financial literacy tooltips

### Integration Features
- [ ] Share results on social media
- [ ] Integration with accounting software
- [ ] Calendar reminders for tax dates
- [ ] API endpoints for calculations
- [ ] Webhook support
- [ ] Open Banking data integration
- [ ] Employer payroll system integration
- [ ] IRD data synchronization
- [ ] Financial advisor sharing tools

### Educational Content
- [ ] Tax tips and guides
- [ ] Interactive tutorials
- [ ] FAQ section
- [ ] Tax updates notifications
- [ ] Video explanations
- [ ] Personalized tax optimization tips
- [ ] Life event financial impact calculators
- [ ] Gamified financial literacy modules
- [ ] Contextual financial insights

### Progressive Web App Features
- [ ] Offline support
- [ ] Push notifications
- [ ] App-like experience
- [ ] Auto-updates
- [ ] Install prompts

### UI/UX Improvements
- [ ] Smart defaults based on user profile
- [ ] Progressive disclosure of advanced features
- [ ] Calculation history with undo/redo
- [ ] Input validation with real-time feedback
- [ ] Multi-step guided calculation flows
- [ ] Personalized dashboard with financial insights
- [ ] Natural language input ("I earn $X per hour for Y hours...")
- [ ] AI-powered financial recommendations
- [ ] Contextual help integrated throughout calculator
- [ ] Slider-based quick calculator for core use cases
- [ ] Compare scenarios side-by-side
- [ ] Salary change impact preview
