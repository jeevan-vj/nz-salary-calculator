import { describeBands, money, percent } from '../utils/format';
import { incomeTax } from '../utils/taxCalculator';
import { CURRENT_RATES } from '../utils/taxRates';

export default function BracketTable() {
  return (
    <table>
      <thead>
        <tr><th>Income</th><th>Rate</th><th>Total tax at the top of the band</th></tr>
      </thead>
      <tbody>
        {describeBands(CURRENT_RATES.incomeTax).map((band) => (
          <tr key={band.rate}>
            <td>{band.label}</td>
            <td>{percent(band.rate)}</td>
            <td>{band.upTo === Infinity ? 'No upper limit' : money(incomeTax(band.upTo), true)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
