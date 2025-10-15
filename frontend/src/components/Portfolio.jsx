import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Portfolio({ quotes }) {
  const [portfolio, setPortfolio] = useState(() => {
    const saved = localStorage.getItem("userPortfolio");
    return saved
      ? JSON.parse(saved)
      : [
          { symbol: "AAPL", quantity: 10 },
          { symbol: "TSLA", quantity: 5 },
          { symbol: "NVDA", quantity: 3 },
        ];
  });

  const [totalValue, setTotalValue] = useState(0);

  // ✅ Calculate total live value whenever prices or holdings update
  useEffect(() => {
    let total = 0;
    portfolio.forEach((item) => {
      const live = quotes[item.symbol];
      if (live?.price) total += live.price * item.quantity;
    });
    setTotalValue(total);
  }, [portfolio, quotes]);

  const handleQuantityChange = (index, newQty) => {
    const updated = [...portfolio];
    updated[index].quantity = parseFloat(newQty) || 0;
    setPortfolio(updated);
    localStorage.setItem("userPortfolio", JSON.stringify(updated));
  };

  const handleRemove = (symbol) => {
    const updated = portfolio.filter((p) => p.symbol !== symbol);
    setPortfolio(updated);
    localStorage.setItem("userPortfolio", JSON.stringify(updated));
  };

  const handleAddStock = () => {
    const newStock = prompt("Enter new stock symbol (e.g. MSFT):")?.toUpperCase();
    if (newStock && !portfolio.find((p) => p.symbol === newStock)) {
      const updated = [...portfolio, { symbol: newStock, quantity: 1 }];
      setPortfolio(updated);
      localStorage.setItem("userPortfolio", JSON.stringify(updated));
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-gray-800 via-gray-900 to-black text-white shadow-lg rounded-2xl p-5 border border-gray-700"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        💼 Live Portfolio Value
      </h2>

      <div className="overflow-x-auto rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-700 text-gray-200">
            <tr>
              <th className="px-3 py-2">Symbol</th>
              <th className="px-3 py-2 text-right">Quantity</th>
              <th className="px-3 py-2 text-right">Live Price</th>
              <th className="px-3 py-2 text-right">Value ($)</th>
              <th className="px-3 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {portfolio.map((item, i) => {
              const live = quotes[item.symbol];
              const price = live?.price ? live.price.toFixed(2) : "0.00";
              const value = (price * item.quantity).toFixed(2);
              const change = live?.change || 0;
              const changeColor =
                change > 0
                  ? "text-green-400"
                  : change < 0
                  ? "text-red-400"
                  : "text-gray-300";

              return (
                <tr
                  key={item.symbol}
                  className="border-t border-gray-700 hover:bg-gray-800 transition-colors"
                >
                  <td className="px-3 py-2 font-semibold text-blue-300">
                    {item.symbol}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      className="w-16 text-right bg-gray-900 border border-gray-700 rounded-md px-1 py-0.5 text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(i, e.target.value)}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    ${price}{" "}
                    <span className={`text-xs ml-1 ${changeColor}`}>
                      ({change.toFixed(2)}%)
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-medium">
                    ${value}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => handleRemove(item.symbol)}
                      className="text-red-400 hover:text-red-500"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <button
          onClick={handleAddStock}
          className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-500 text-sm"
        >
          + Add Stock
        </button>
        <div className="text-right font-semibold text-lg text-blue-300">
          Total Value: ${totalValue.toFixed(2)}
        </div>
      </div>
    </motion.div>
  );
}
