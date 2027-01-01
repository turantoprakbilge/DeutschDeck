import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/markdown.css";
import "./styles/visuals.css";
import "./styles/mobile.css";
import "./styles/modern.css";
import "./styles/simple.css";
import "./styles/wordLookup.css";
import { initMobileRuntime } from "./lib/mobileInit.ts";
import { scheduleDeckUpdateCheck } from "./lib/mobileUpdater.ts";
import { I18nProvider } from "./lib/i18n.tsx";
import { ThemeStyleProvider } from "./lib/themeStyle.tsx";
import { App } from "./App.tsx";

initMobileRuntime();
scheduleDeckUpdateCheck("deutschdeck");

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <I18nProvider>
        <ThemeStyleProvider>
          <App />
        </ThemeStyleProvider>
      </I18nProvider>
    </React.StrictMode>,
  );
}
