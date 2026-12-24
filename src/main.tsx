import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/markdown.css";
import "./styles/mobile.css";
import { initMobileRuntime } from "./lib/mobileInit.ts";
import { scheduleDeckUpdateCheck } from "./lib/mobileUpdater.ts";
import { ThemeStyleProvider } from "./lib/themeStyle.tsx";
import { App } from "./App.tsx";

initMobileRuntime();
scheduleDeckUpdateCheck("deutschdeck");

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <ThemeStyleProvider>
        <App />
      </ThemeStyleProvider>
    </React.StrictMode>,
  );
}
