// src/App.js
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { ReportsProvider } from "./context/ReportsContext"; // ✅ Import the context

function App() {
  return (
    <BrowserRouter>
      {/* Main container */}
      <div className="min-h-screen bg-[#710d0d]">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Wrap Dashboard routes with ReportsProvider for real-time updates */}
          <Route
            path="/dashboard/*"
            element={
              <ReportsProvider>
                <Dashboard />
              </ReportsProvider>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;