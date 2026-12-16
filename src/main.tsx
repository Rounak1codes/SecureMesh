import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { installSpotlight } from "./lib/spotlight";

// Offline-first local font bundles: Archivo (variable weight + width) for the
// interface, Geist Mono for IDs, coordinates and times.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/geist-mono";

// Tokens first: every other stylesheet depends on the custom properties they
// define. polish.css is last: surface finish and motion layered over app.css.
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/polish.css";
import "./styles/workspace.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("SecureMesh could not find its root element.");
}

installSpotlight();

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
