// frontend/src/components/StockTrends.jsx
import { useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const SOCKET_URL = "http://localhost:5000"; // backend URL
const socket = io(SOCKET_URL, { transports: ["websocket"] });

// list of symbols (must match backend)
const SYMBOLS = [
  "BINANCE:BTCUSDT",
  "BINANCE:ETHUSDT",
  "BINANCE:BNBUSDT",
  "AAPL",
  "NVDA",
  "MSFT",
  "GOOGL",
  "TSLA",
];

const COLORS = [
  "#3366FF",
  "#FF6600",
  "#FFCC00",
  "#00AA55",
  "#AA00FF",
  "#FF0066",
  "#00CCCC",
  "#996633",
];

export default function StockTrends() {
  const [dataMap, setDataMap] = useState({});
  const [predictions, setPredictions] = useState({});
  const [lastPriceChange, setLastPriceChange] = useState({});

  // receive live data via socket
  useEffect(() => {
    socket.on("connect", () => console.log("✅ socket connected"));
    socket.on("disconnect", () => console.log("⚠ socket disconnected"));

    socket.on("stock_data", (trades) => {
      setDataMap((prev) => {
        const next = { ...prev };
        const priceChange = {};

        trades.forEach((trade) => {
          const symbol = trade.s;
          const price = trade.p;
          const time = new Date(trade.t).toLocaleTimeString();

          if (!next[symbol]) next[symbol] = [];
          const prevPrice =
            next[symbol].length > 0
              ? next[symbol][next[symbol].length - 1].price
              : price;

          priceChange[symbol] =
            price > prevPrice ? "up" : price < prevPrice ? "down" : "same";

          next[symbol] = [...next[symbol], { time, price }].slice(-30);
        });

        setLastPriceChange((prevState) => ({ ...prevState, ...priceChange }));
        return next;
      });
    });

    return () => {
      socket.off("stock_data");
    };
  }, []);

  // helper: merge all stock data by time
  const buildMergedData = () => {
    const timeSet = new Set();
    SYMBOLS.forEach((s) => {
      (dataMap[s] || []).forEach((p) => timeSet.add(p.time));
    });

    const times = Array.from(timeSet).sort((a, b) => {
      const da = Date.parse("01/01/2000 " + a);
      const db = Date.parse("01/01/2000 " + b);
      return da - db;
    });

    const merged = times.map((time) => {
      const obj = { time };
      SYMBOLS.forEach((s) => {
        const found = (dataMap[s] || []).find((p) => p.time === time);
        obj[s] = found ? found.price : null;
      });
      return obj;
    });

    // Add predicted next point
    if (Object.keys(predictions).length > 0) {
      const futureTime = new Date(Date.now() + 1000).toLocaleTimeString();
      const predObj = { time: futureTime };
      SYMBOLS.forEach((s) => {
        predObj[s + "_pred"] = predictions[s] ?? null;
      });
      merged.push(predObj);
    }

    return merged.slice(-31);
  };

  const mergedData = buildMergedData();

  // Fetch AI prediction
  const fetchPredictionForSymbol = useCallback(async (symbol, prices) => {
    try {
      const res = await fetch(`${SOCKET_URL}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prices }),
      });
      const json = await res.json();
      if (json.predictedPrice != null) {
        setPredictions((p) => ({ ...p, [symbol]: Number(json.predictedPrice) }));
      }
    } catch (err) {
      console.error("Predict error", err);
    }
  }, []);

  // Run predictions every 10s
  useEffect(() => {
    const timer = setInterval(() => {
      Object.entries(dataMap).forEach(([symbol, arr]) => {
        if (arr.length >= 3) {
          const prices = arr.map((pt) => pt.price);
          fetchPredictionForSymbol(symbol, prices);
        }
      });
    }, 10000);
    return () => clearInterval(timer);
  }, [dataMap, fetchPredictionForSymbol]);

  return (
    <div
      style={{
        padding: 16,
        background: "#0f172a",
        borderRadius: 12,
        color: "#fff",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 12 }}>
        📊 Live Stock & Crypto Trends (with AI & Arrows)
      </h2>

      {mergedData.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>
          Waiting for live data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={480}>
          <LineChart data={mergedData}>
            <CartesianGrid stroke="#1f2937" />
            <XAxis dataKey="time" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip />
            <Legend />
            {SYMBOLS.map((sym, idx) => (
              <Line
                key={sym}
                dataKey={sym}
                stroke={COLORS[idx % COLORS.length]}
                dot={false}
                strokeWidth={2}
                name={sym}
                connectNulls={true}
              />
            ))}
            {SYMBOLS.map((sym) => (
              <Line
                key={sym + "_pred"}
                dataKey={sym + "_pred"}
                stroke="#22c55e"
                strokeDasharray="5 5"
                dot={{ stroke: "#22c55e", r: 4 }}
                strokeWidth={2}
                name={sym + " (Pred)"}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}

      {/* Cards with arrows */}
      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 10,
        }}
      >
        {SYMBOLS.map((s, i) => {
          const latest =
            dataMap[s] && dataMap[s].length > 0
              ? dataMap[s][dataMap[s].length - 1].price
              : "—";
          const trend = lastPriceChange[s];
          const arrow =
            trend === "up" ? "↑" : trend === "down" ? "↓" : "→";
          const color =
            trend === "up" ? "#22c55e" : trend === "down" ? "#ef4444" : "#9ca3af";

          return (
            <div
              key={s}
              style={{
                background: "#111827",
                borderRadius: 10,
                padding: 10,
                textAlign: "center",
              }}
            >
              <strong style={{ color: COLORS[i % COLORS.length], fontSize: 14 }}>
                {s}
              </strong>
              <div style={{ fontSize: 12, marginTop: 6 }}>
                <span style={{ color }}>{arrow}</span>{" "}
                <span style={{ color: "#e5e7eb" }}>
                  {latest !== "—" ? `$${latest}` : "—"}
                </span>
              </div>
              {predictions[s] && (
                <div style={{ fontSize: 11, color: "#22c55e", marginTop: 4 }}>
                  Pred: ${predictions[s]}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
