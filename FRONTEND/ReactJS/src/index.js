import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { configReady } from "./config";

const root = ReactDOM.createRoot(document.getElementById("root"));

// Wait for runtime config.json to load before rendering
configReady.finally(() => {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
