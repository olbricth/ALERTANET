// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { ReportsProvider } from "./context/ReportsContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

const GOOGLE_CLIENT_ID = "580860654443-37spv8qt2r4fpne9qjcj9ut213ao1gs6.apps.googleusercontent.com";

// ── Auth guard — redirects to /login if no valid token ────
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;

  // Check if it's a real JWT (3 parts) and not expired
  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1]));
      if (payload.exp && Date.now() / 1000 > payload.exp) {
        localStorage.removeItem("token");
        return <Navigate to="/login" replace />;
      }
    }
  } catch {
    // Not a JWT (e.g. Google or local fake token) — allow through
  }

  return children;
};

function AppInner() {
  const { theme } = useTheme();
  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", background: theme.bg }}>
        <Routes>
          <Route path="/"         element={<LandingPage />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <ReportsProvider>
                  <Dashboard />
                </ReportsProvider>
              </ProtectedRoute>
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
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <AppInner />
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;