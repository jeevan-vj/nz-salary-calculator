import Link from 'next/link';
import { money } from '../utils/format';
import { calculatePay } from '../utils/taxCalculator';
import { CURRENT_RATES as R, MEDIAN_EARNINGS } from '../utils/taxRates';

type Range = [role: string, pay: string];

const professions: { title: string; roles: Range[] }[] = [
  {
    title: 'Technology',
    roles: [
      ['Software developer', '$65,000 – $120,000'], ['Data scientist', '$80,000 – $130,000'],
      ['IT manager', '$90,000 – $150,000'], ['DevOps engineer', '$75,000 – $125,000'],
    ],
  },
  {
    title: 'Healthcare',
    roles: [
      ['Registered nurse', '$55,000 – $80,000'], ['General practitioner', '$120,000 – $200,000'],
      ['Physiotherapist', '$60,000 – $85,000'], ['Pharmacist', '$65,000 – $95,000'],
    ],
  },
  {
    title: 'Finance and business',
    roles: [
      ['Accountant', '$50,000 – $85,000'], ['Financial analyst', '$60,000 – $95,000'],
      ['Business analyst', '$65,000 – $100,000'], ['Project manager', '$70,000 – $110,000'],
    ],
  },
];

const teachers: Range[] = [
  ['Beginning teacher', '$55,000 – $60,000'], ['Primary teacher, experienced', '$60,000 – $75,000'],
  ['Secondary teacher, experienced', '$65,000 – $85,000'], ['Senior teacher or head of department', '$80,000 – $95,000'],
  ['Deputy principal', '$95,000 – $120,000'], ['Principal', '$100,000 – $180,000+'],
];

const drivers: Range[] = [
  ['Local delivery driver', '$45,000 – $55,000'], ['Class 2 truck driver', '$50,000 – $65,000'],
  ['Class 4 truck driver', '$55,000 – $75,000'], ['Class 5 truck driver', '$60,000 – $85,000'],
  ['Long-haul driver', '$70,000 – $95,000+'], ['Dangerous goods driver', '$65,000 – $90,000'],
];

function RangeTable({ rows }: { rows: Range[] }) {
  return (
    <table>
      <thead><tr><th>Role</th><th>Yearly pay before tax</th></tr></thead>
      <tbody>{rows.map(([role, pay]) => <tr key={role}><td>{role}</td><td>{pay}</td></tr>)}</tbody>
    </table>
  );
}

export default function SalaryGuidePage() {
  const medianYear = MEDIAN_EARNINGS.weekly * 52;
  const medianNet = calculatePay({ annualGross: medianYear, kiwiSaverRate: R.kiwiSaver.defaultRate }).net;
  const minimumYear = R.minimumWage.adult * 2080;
  const minimumNet = calculatePay({ annualGross: minimumYear }).net;

  return (
    <div className="page">
      <h1 className="page-title">NZ salary guide</h1>
      <p className="page-intro">Median pay, the minimum wage and typical ranges for common jobs.</p>

      <article className="article">
        <section id="average-salary-nz">
          <h2>Average salary in New Zealand</h2>
          <p>
            Half of wage and salary earners make more than {money(MEDIAN_EARNINGS.weekly)} a week and half make less.
            That&apos;s about {money(medianYear)} a year, or {money(MEDIAN_EARNINGS.hourly, true)} an hour (Stats NZ
            medians, {MEDIAN_EARNINGS.period}). They include part-time workers.
          </p>
          <p>
            On {money(medianYear)}, take-home pay is about {money(medianNet)} a year with {R.kiwiSaver.defaultRate}%
            KiwiSaver and no student loan. <Link href="/" className="link">Work out yours</Link>.
          </p>
        </section>

        <section id="minimum-wage-nz">
          <h2>Minimum wage</h2>
          <p>
            From {R.startsOn}, the adult minimum wage is {money(R.minimumWage.adult, true)} an hour. The starting-out
            and training rate is {money(R.minimumWage.startingOut, true)}, which is 80% of the adult rate.
          </p>
          <p>
            At 40 hours a week that&apos;s {money(minimumYear)} a year before tax, and about {money(minimumNet)} after
            tax and ACC. See the <Link href="/hourly-rate-calculator" className="link">hourly rate calculator</Link> for
            other hours.
          </p>
        </section>

        <h2>Pay by job</h2>
        <p>
          The ranges on the rest of this page are rough guides that haven&apos;t been checked against a 2026 pay survey.
          Look at current job ads or your collective agreement before relying on them.
        </p>
        {professions.map(({ title, roles }) => (
          <section key={title}>
            <h3>{title}</h3>
            <RangeTable rows={roles} />
          </section>
        ))}

        <section id="teacher-salary-nz">
          <h2>Teacher salaries</h2>
          <p>
            Pay for teachers in state schools is set by collective agreements, and depends on qualifications,
            experience and extra responsibilities.
          </p>
          <RangeTable rows={teachers} />
        </section>

        <section id="truck-driver-salary-nz">
          <h2>Truck driver salaries</h2>
          <p>Pay depends on licence class, routes and hours. Night shifts and long trips can add allowances.</p>
          <RangeTable rows={drivers} />
        </section>
      </article>
    </div>
  );
}
