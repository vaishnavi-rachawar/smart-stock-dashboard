import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import User from "./login/User";            // ✅ Login Page
import Dashboard from "./pages/Dashboard";  // ✅ Dashboard after login

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<User />} />               {/* Login page */}
        <Route path="/dashboard" element={<Dashboard />} /> {/* Dashboard */}
      </Routes>
    </Router>
  );
}

export default App;
