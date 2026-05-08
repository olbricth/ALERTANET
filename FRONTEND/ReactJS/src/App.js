// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { ReportsProvider } from "./context/ReportsContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

const GOOGLE_CLIENT_ID = "580860654443-37spv8qt2r4fpne9qjcj9ut213ao1gs6.apps.googleusercontent.com";

function AppInner() {
  const { theme } = useTheme();
  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", background: theme.bg }}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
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
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <AppInner />
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
