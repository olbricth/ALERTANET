// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";   // ← NEW import
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { ReportsProvider } from "./context/ReportsContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

function AppInner() {
  const { theme } = useTheme();
  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", background: theme.bg }}>
        <Routes>
          {/* "/" now shows LandingPage first instead of Login */}
          <Route path="/"        element={<LandingPage />} />
          <Route path="/login"   element={<Login />} />
          {/* Register is disabled — redirect to login */}
          <Route path="/register" element={<Navigate to="/login" replace />} />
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

function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}

export default App;