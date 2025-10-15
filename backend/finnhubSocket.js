const STOCKS = ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA"];
const CRYPTOS = ["BINANCE:BTCUSDT", "BINANCE:ETHUSDT", "BINANCE:BNBUSDT"];
const ALL_SYMBOLS = [...STOCKS, ...CRYPTOS];
let currentSymbols = ALL_SYMBOLS;

let finnhubSocket = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);

finnhubSocket.on("open", () => {
  console.log("✅ Connected to Finnhub WebSocket");
  subscribeToSymbols(currentSymbols);
});

finnhubSocket.on("message", (data) => {
  try {
    const msg = JSON.parse(data);
    if (msg.type === "trade") {
      io.emit("stock_data", msg.data);
    }
  } catch (error) {
    console.error("❌ Error parsing message:", error);
  }
});
