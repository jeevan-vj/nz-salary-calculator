import type { Metadata } from "next";
import Link from "next/link";
import { money, percent } from "../utils/format";
import { CURRENT_RATES } from "../utils/taxRates";

export const metadata: Metadata = {
  title: "Student Loan Repayment NZ 2026/2027 | Thresholds and Repayment Rules",
  description:
    "Learn NZ student loan repayment rules, thresholds, repayment rate, and how to estimate your payoff timeline.",
  alternates: {
    canonical: "https://nzsalarycalculator.iamjeevan.com/student-loan-repayment",
  },
};

export default function StudentLoanRepaymentPage() {
  const { threshold, weeklyThreshold, rate } = CURRENT_RATES.studentLoan;
  return (
    <div className="page">
      <h1 className="page-title">Student loan repayments {CURRENT_RATES.label}</h1>
      <p className="page-intro">How repayments come out of your pay if you live in New Zealand.</p>
      <article className="article mt-6">
        <h2>Main job</h2>
        <p>
          You repay {percent(rate)} of everything you earn over {money(threshold)} a year, or{" "}
          {money(weeklyThreshold)} a week. Your tax code should end in SL, such as M SL.
        </p>
        <p>
          On $80,000 a year, that&apos;s {percent(rate)} of {money(80000 - threshold)}:{" "}
          {money((80000 - threshold) * rate, true)} a year.
        </p>
        <h2>Second job</h2>
        <p>
          The threshold doesn&apos;t apply. You repay {percent(rate)} from the first dollar, so $200 a week means a $24
          repayment. If your main job pays less than the threshold, you can apply to Inland Revenue for a special
          deduction rate.
        </p>
        <h2>Interest</h2>
        <p>Loans are interest-free while you live in New Zealand. Different repayments and interest apply overseas.</p>
      </article>
      <Link href="/student-loan-calculator" className="btn-primary mt-6">See how long yours will take</Link>
    </div>
  );
}
