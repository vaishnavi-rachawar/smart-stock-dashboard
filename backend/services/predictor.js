// backend/services/predictor.js
import ss from "simple-statistics";

export function predictNextPrice(prices) {
  if (!prices || prices.length < 2) return null;

  const data = prices.map((p, i) => [i, p]);
  const regression = ss.linearRegression(data);
  const line = ss.linearRegressionLine(regression);
  const nextIndex = prices.length;

  const nextValue = line(nextIndex);
  return Number(nextValue.toFixed(2));
}
