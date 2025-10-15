import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

import StockTrends from "../components/StockTrends";
import TopMovers from "../components/TopMovers";
import NewsFeed from "../components/NewsFeed";
import Portfolio from "../components/Portfolio";
import StockTrendsAI from "../components/StockTrendsAI";

const API_URL = "http://localhost:5000"; // backend URL

export default function Dashboard() {
  const [quotes, setQuotes] = useState({});
  const [showProfile, setShowProfile] = useState(false);
  const [userData, setUserData] = useState({ name: "", email: "" });

  const navigate = useNavigate();
  const profileRef = useRef();

  /* ==========================
     ✅ Load stored user data
  =========================== */
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("userProfile"));
    if (storedUser && storedUser.name && storedUser.email) {
      setUserData(storedUser);
    } else {
      setUserData({ name: "Guest User", email: "guest@example.com" });
    }
  }, []);

  /* ==========================
     ✅ Connect WebSocket (Finnhub relay)
  =========================== */
  useEffect(() => {
    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      console.log("✅ Connected to backend WebSocket");
    });

    socket.on("stock_data", (data) => {
      if (Array.isArray(data)) {
        setQuotes((prevQuotes) => {
          const updated = { ...prevQuotes };
          data.forEach((trade) => {
            const symbol = trade.s;
            const price = trade.p;
            if (!symbol || !price) return;

            const prevPrice = updated[symbol]?.price || price;
            const change = ((price - prevPrice) / prevPrice) * 100;

            updated[symbol] = { price, change };
          });
          return updated;
        });
      }
    });

    socket.on("connect_error", (err) => {
      console.error("⚠ WebSocket connection failed:", err.message);
    });

    socket.on("disconnect", () => {
      console.warn("⚠ Disconnected from backend WebSocket");
    });

    return () => socket.disconnect();
  }, []);

  /* ==========================
     ✅ Profile Popup Controls
  =========================== */
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    return parts
      .map((p) => p[0].toUpperCase())
      .join("")
      .slice(0, 2);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ==========================
     ✅ Logout Button → Redirect to Dashboard
  =========================== */
  const handleLogout = () => {
    localStorage.removeItem("userProfile");
    setShowProfile(false);
    navigate("/dashboard"); // 🔁 Redirects to Dashboard page instead of /login
  };

  /* ==========================
     ✅ Dashboard UI
  =========================== */
  return (
    <div className="relative bg-gray-900 text-white min-h-screen p-6">
      {/* ===== Header ===== */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">
          📈 Smart Stock Dashboard (Live)
        </h1>
      </div>

      {/* ===== Dashboard Layout ===== */}
      <div className="grid grid-cols-12 gap-4">
        {/* ==== Left (Market Insights + AI Trends) ==== */}
        <div className="col-span-8 space-y-4">
          <StockTrends quotes={quotes} />
          <StockTrendsAI quotes={quotes} />
        </div>

        {/* ==== Right (Top Movers + Portfolio + News) ==== */}
        <div className="col-span-4 space-y-4">
          <TopMovers quotes={quotes} />
          <Portfolio quotes={quotes} />
          <NewsFeed />
        </div>
      </div>

      {/* ===== Fixed Profile Icon (Bottom-Left) ===== */}
      <div
        className="fixed bottom-4 left-6 z-50 cursor-pointer transition-transform hover:scale-110"
        onClick={() => setShowProfile(!showProfile)}
        title="Profile"
      >
        <div className="bg-blue-600 text-white w-11 h-11 flex items-center justify-center rounded-full font-bold text-lg shadow-md">
          {getInitials(userData.name)}
        </div>
      </div>

      {/* ===== Animated Profile Info Popup (Bottom-Left) ===== */}
      <AnimatePresence>
        {showProfile && (
          <motion.div
            ref={profileRef}
            key="profile-popup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-16 left-6 z-50 bg-white text-gray-900 shadow-xl rounded-2xl p-5 w-72 border border-gray-200"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Profile Info
            </h2>

            <div className="space-y-1 text-gray-700">
              <p>
                <strong>Name:</strong> {userData.name}
              </p>
              <p>
                <strong>Email:</strong> {userData.email}
              </p>
            </div>

            <div className="mt-5 flex justify-between">
              <button
                onClick={() => setShowProfile(false)}
                className="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded-lg hover:bg-red-500"
              >
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Footer ===== */}
      <footer className="mt-10 text-center text-sm text-gray-400">
        Live data powered by Finnhub | Smart Dashboard ©{" "}
        {new Date().getFullYear()}
      </footer>
    </div>
  );
}
