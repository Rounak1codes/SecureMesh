import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Offline-first local font bundles: Figtree (400, 500, 600, 700) and JetBrains Mono (400, 500)
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";

// Tokens first: every other stylesheet depends on the custom properties they
// define.
import "./styles/tokens.css";
import "./styles/app.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("SecureMesh could not find its root element.");
}

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
