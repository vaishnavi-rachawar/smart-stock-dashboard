import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

export default function PredictionChart() {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        symbols: ["AAPL", "TSLA", "MSFT", "AMZN"],
        days: 5,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        const combined = {};
        Object.keys(data).forEach((symbol) => {
          if (Array.isArray(data[symbol])) {
            data[symbol].forEach((entry) => {
              const date = new Date(entry.ds).toLocaleDateString();
              if (!combined[date]) combined[date] = { date };
              combined[date][symbol] = entry.yhat;
            });
          }
        });
        setChartData(Object.values(combined));
      });
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2">
        AI Predictions (Next 5 Days)
      </h2>
      <LineChart width={800} height={400} data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="AAPL" stroke="#8884d8" />
        <Line type="monotone" dataKey="TSLA" stroke="#82ca9d" />
        <Line type="monotone" dataKey="MSFT" stroke="#ff7300" />
        <Line type="monotone" dataKey="AMZN" stroke="#ff0000" />
      </LineChart>
    </div>
  );
}
