"use client";

import { useState } from "react";
import { AmountField } from "../components/fields";
import { money } from "../utils/format";
import { parseAmount } from "../utils/salaryParser";

// Rough estimates relative to Auckland. Not taken from an official source.
const CITY_INDEX: Record<string, number> = {
  Auckland: 1,
  Wellington: 0.94,
  Christchurch: 0.86,
  Hamilton: 0.82,
  Dunedin: 0.79,
};

function requiredSalary(currentSalary: number, fromCity: string, toCity: string) {
  const fromIndex = CITY_INDEX[fromCity];
  const toIndex = CITY_INDEX[toCity];
  return (currentSalary / fromIndex) * toIndex;
}

const CITIES = Object.keys(CITY_INDEX);

function CityField({ label, value, onChange }: { label: string; value: string; onChange: (city: string) => void }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field">
        {CITIES.map((city) => <option key={city}>{city}</option>)}
      </select>
    </label>
  );
}

export default function CostOfLivingCalculatorPage() {
  const [salary, setSalary] = useState("90,000");
  const [fromCity, setFromCity] = useState("Auckland");
  const [toCity, setToCity] = useState("Christchurch");

  const current = parseAmount(salary) ?? 0;
  const equivalent = requiredSalary(current, fromCity, toCity);
  const difference = equivalent - current;

  return (
    <div className="page">
      <h1 className="page-title">Cost of living calculator</h1>
      <p className="page-intro">
        Get a rough idea of the salary you&apos;d need to keep the same buying power in another city.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <section aria-label="Your move" className="card space-y-5">
          <AmountField label="Yearly pay before tax" value={salary} onChange={setSalary} />
          <CityField label="Moving from" value={fromCity} onChange={setFromCity} />
          <CityField label="Moving to" value={toCity} onChange={setToCity} />
        </section>

        <section aria-label="Results" className="card">
          <p className="text-sm font-medium text-muted-foreground">Similar salary in {toCity}</p>
          <p className="mt-1 text-5xl font-bold tracking-tight text-primary">{money(equivalent)}</p>
          <p className="mt-4 text-sm">
            {Math.round(difference) === 0
              ? `That's the same as in ${fromCity}.`
              : `That's ${money(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than in ${fromCity}.`}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            This uses our own rough estimates of city costs, not official statistics. Rent varies the most, so check
            current listings before you decide.
          </p>
        </section>
      </div>
    </div>
  );
}
