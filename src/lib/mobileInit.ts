import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export function initMobileRuntime(): void {
  if (!Capacitor.isNativePlatform()) return;

  document.documentElement.dataset.platform = Capacitor.getPlatform();

  const applyStatusBar = () => {
    const theme = document.documentElement.dataset.theme;
    const isDark = theme === "moria";
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setBackgroundColor({ color: isDark ? "#121010" : "#f2eee4" }).catch(() => {});
    StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});
  };

  applyStatusBar();

  const observer = new MutationObserver(() => applyStatusBar());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-style"],
  });

  CapApp.addListener("backButton", () => {
    const openDialog = document.querySelector("dialog[open]") as HTMLDialogElement | null;
    if (openDialog) {
      const closeBtn = openDialog.querySelector<HTMLButtonElement>(
        'button[aria-label*="Close"], button[aria-label*="close"], .dialog-header button',
      );
      if (closeBtn) {
        closeBtn.click();
      } else {
        openDialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      }
      return;
    }

    const hash = window.location.hash.replace("#", "").trim().toLowerCase();
    if (hash && hash !== "map") {
      window.location.hash = "map";
      return;
    }

    CapApp.exitApp().catch(() => {});
  }).catch(() => {});
}
