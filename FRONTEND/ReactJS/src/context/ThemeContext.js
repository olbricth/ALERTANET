import React, { createContext, useContext, useState, useEffect } from "react";

export const THEMES = {
  white: {
    name: "White",
    bg: "#f5f5f5",
    sidebar: "#1a1a2e",
    topbar: "#16213e",
    card: "#ffffff",
    cardBorder: "rgba(0,0,0,0.08)",
    accent: "#e94560",
    accentText: "#e94560",
    text: "#1a1a2e",
    textMuted: "#666",
    navText: "#aab",
    navActive: "#e94560",
    sidebarBg: "#1a1a2e",
    searchBg: "#ffffff",
    searchText: "#333",
    logoutBg: "#ffffff",
    logoutText: "#1a1a2e",
    loginBg: "#f5f5f5",
    loginCard: "#ffffff",
    loginLeft: "#f9f9f9",
    loginRight: "#1a1a2e",
  },
  maroon: {
    name: "Maroon",
    bg: "#904a00",
    sidebar: "#430a0a",
    topbar: "#430a0a",
    card: "#fbe7e7",
    cardBorder: "rgba(139,26,26,0.15)",
    accent: "#f0a500",
    accentText: "#f0a500",
    text: "#430a0a",
    textMuted: "#c9a8a8",
    navText: "#c9a8a8",
    navActive: "#f0a500",
    sidebarBg: "#430a0a",
    searchBg: "#fbe7e7",
    searchText: "#333",
    logoutBg: "#fbe7e7",
    logoutText: "#1c1c1c",
    loginBg: "#710d0d",
    loginCard: "#fce9e9",
    loginLeft: "#fbe7e7",
    loginRight: "#2f0d0d",
  },
  midnight: {
    name: "Midnight Blue",
    bg: "#0f172a",
    sidebar: "#1e293b",
    topbar: "#1e293b",
    card: "#1e293b",
    cardBorder: "rgba(99,179,237,0.15)",
    accent: "#38bdf8",
    accentText: "#38bdf8",
    text: "#e2e8f0",
    textMuted: "#94a3b8",
    navText: "#94a3b8",
    navActive: "#38bdf8",
    sidebarBg: "#1e293b",
    searchBg: "#334155",
    searchText: "#e2e8f0",
    logoutBg: "#334155",
    logoutText: "#e2e8f0",
    loginBg: "#0f172a",
    loginCard: "#1e293b",
    loginLeft: "#1e293b",
    loginRight: "#0f172a",
  },
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeKey, setThemeKey] = useState(() => {
    return localStorage.getItem("alertaNet_theme") || "maroon";
  });

  const theme = THEMES[themeKey] || THEMES.maroon;

  const setTheme = (key) => {
    setThemeKey(key);
    localStorage.setItem("alertaNet_theme", key);
  };

  // Apply bg to body
  useEffect(() => {
    document.body.style.backgroundColor = theme.bg;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, themeKey, setTheme, THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
