// -------------------- IMPORTS --------------------
import express from "express";
import http from "http";
import { Server } from "socket.io";
import WebSocket from "ws";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";

dotenv.config();

// -------------------- CONFIG --------------------
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

// -------------------- CORS --------------------
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
];
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  })
);

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// -------------------- SYMBOLS --------------------
const STOCKS = ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA"];
const CRYPTOS = ["BINANCE:BTCUSDT", "BINANCE:ETHUSDT", "BINANCE:BNBUSDT"];
const ALL_SYMBOLS = [...STOCKS, ...CRYPTOS];

// -------------------- FINNHUB SOCKET --------------------
let finnhubSocket = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);

finnhubSocket.on("open", () => {
  console.log("✅ Connected to Finnhub WebSocket");
  subscribeToSymbols(ALL_SYMBOLS);
});

finnhubSocket.on("message", (data) => {
  try {
    const msg = JSON.parse(data);
    if (msg.type === "trade") {
      io.emit("stock_data", msg.data); // broadcast to frontend
    }
  } catch (err) {
    console.error("❌ Parse error:", err);
  }
});

finnhubSocket.on("close", () => {
  console.warn("⚠️ Finnhub socket closed. Reconnecting...");
  reconnectToFinnhub();
});

finnhubSocket.on("error", (err) => {
  console.error("⚠️ Finnhub socket error:", err.message);
});

// -------------------- SOCKET.IO EVENTS --------------------
io.on("connection", (socket) => {
  console.log("🔗 Frontend connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("❌ Frontend disconnected:", socket.id);
  });
});

// -------------------- FUNCTIONS --------------------
function subscribeToSymbols(symbols) {
  if (!finnhubSocket || finnhubSocket.readyState !== WebSocket.OPEN) return;
  symbols.forEach((symbol) => {
    finnhubSocket.send(JSON.stringify({ type: "subscribe", symbol }));
    console.log(`📡 Subscribed to ${symbol}`);
  });
}

function reconnectToFinnhub() {
  setTimeout(() => {
    finnhubSocket = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);
    finnhubSocket.on("open", () => {
      console.log("🔁 Reconnected to Finnhub");
      subscribeToSymbols(ALL_SYMBOLS);
    });
  }, 3000);
}

// -------------------- NEWS ENDPOINT --------------------
app.get("/api/news", async (req, res) => {
  try {
    const category = req.query.category || "general";
    const url = `https://finnhub.io/api/v1/news?category=${category}&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      return res.json([]); // No news found
    }

    res.json(data.slice(0, 10)); // Top 10 headlines
  } catch (err) {
    console.error("❌ Error fetching news:", err.message);
    res.status(500).json({ error: "Failed to fetch news" });
  }
});

// -------------------- AI PRICE PREDICTION --------------------
app.post("/api/predict", (req, res) => {
  const prices = req.body.prices || [];
  if (prices.length < 3)
    return res.status(400).json({ error: "Need at least 3 prices for prediction" });

  const avgChange =
    prices.slice(1).reduce((sum, p, i) => sum + (p - prices[i]), 0) /
    (prices.length - 1);

  const nextPrice = (prices[prices.length - 1] + avgChange).toFixed(2);
  res.json({ predictedPrice: nextPrice });
});

// -------------------- ROOT TEST ROUTE --------------------
app.get("/", (req, res) => {
  res.send("✅ Smart Stock Dashboard Backend is running with live data, AI & News!");
});

// -------------------- START SERVER --------------------
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
