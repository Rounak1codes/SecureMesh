import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { installSpotlight } from "./lib/spotlight";

// Offline-first local font bundles: Inter (variable weight + optical size, the
// open stand-in for SF Pro) for the interface, Geist Mono for IDs and times.
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/geist-mono";

// Tokens first: every other stylesheet depends on the custom properties they
// define. polish.css is last: surface finish and motion layered over app.css.
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/polish.css";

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
