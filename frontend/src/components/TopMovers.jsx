import { useEffect, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

const TopMovers = () => {
  const [movers, setMovers] = useState({ gainers: [], losers: [] });

  useEffect(() => {
    console.log("📊 Listening for top movers...");

    const latestPrices = {};

    socket.on("stock_data", (data) => {
      if (!Array.isArray(data)) return;

      data.forEach((trade) => {
        latestPrices[trade.s] = trade.p;
      });

      const sorted = Object.entries(latestPrices)
        .sort((a, b) => b[1] - a[1])
        .map(([symbol, price]) => ({ symbol, price }));

      setMovers({
        gainers: sorted.slice(0, 3),
        losers: sorted.slice(-3).reverse(),
      });
    });

    return () => socket.off("stock_data");
  }, []);

  return (
    <div style={{ marginTop: "40px" }}>
      <h2>📊 Top Movers</h2>
      <div>
        <h3>Top Gainers 🚀</h3>
        <ul>
          {movers.gainers.map((item) => (
            <li key={item.symbol}>
              {item.symbol}: ${item.price.toFixed(2)}
            </li>
          ))}
        </ul>

        <h3>Top Losers 📉</h3>
        <ul>
          {movers.losers.map((item) => (
            <li key={item.symbol}>
              {item.symbol}: ${item.price.toFixed(2)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TopMovers;
