Smart Stock Dashboard (real-time, no auth) - ZIP package created by assistant

Folders:
- backend: node express server that fetches Finnhub quotes and broadcasts via socket.io
- frontend: react app that connects to socket.io and displays portfolio, top movers, trends, news (placeholder)

Quickstart:
1) Backend:
   cd backend
   cp .env.example .env
   # edit .env and set FINNHUB_API_KEY
   npm install
   npm run dev

2) Frontend:
   cd frontend
   npm install
   npm start

Notes:
- Replace FINNHUB_API_KEY in backend/.env with your key.
- MongoDB not required for this zip; sample in-memory portfolio used.
