import { Capacitor, registerPlugin } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";

interface SystemBarsPluginApi {
  setStyle: (opts: { style: "LIGHT" | "DARK" | "DEFAULT"; bar?: "" | "StatusBar" | "NavigationBar" }) => Promise<void>;
}

const SystemBarsNative = registerPlugin<SystemBarsPluginApi>("SystemBars");

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

function getActiveThemePalette(): { bgHex: string; isDark: boolean } {
  const style = document.documentElement.dataset.style || "standard";
  const theme = document.documentElement.dataset.theme || "parchment";
  const isDark = theme === "moria";
  if (style === "standard") {
    return { bgHex: isDark ? "#0f0f0e" : "#f2eee4", isDark };
  }
  return { bgHex: isDark ? "#0D090A" : "#F3F7F2", isDark };
}

export function syncThemeColorMeta(): void {
  const { bgHex, isDark } = getActiveThemePalette();
  const tc = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (tc) tc.content = bgHex;
  if (Capacitor.isNativePlatform()) {
    try {
      window.DeckUpdateBridge?.setSystemTheme?.(isDark, bgHex);
    } catch {
      // Older native APK without setSystemTheme bridge
    }
  }
}

export function initMobileRuntime(): void {
  const applyStatusBar = () => {
    const { bgHex, isDark } = getActiveThemePalette();
    syncThemeColorMeta();
    if (!Capacitor.isNativePlatform()) return;
    const barStyle = isDark ? "DARK" : "LIGHT";
    SystemBarsNative.setStyle({ style: barStyle, bar: "" }).catch(() => {});
    StatusBar.setBackgroundColor({ color: bgHex }).catch(() => {});
    StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});
  };

  if (Capacitor.isNativePlatform()) {
    document.documentElement.dataset.platform = Capacitor.getPlatform();
  }

  applyStatusBar();

  const observer = new MutationObserver(() => applyStatusBar());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-style"],
  });

  if (!Capacitor.isNativePlatform()) return;

  CapApp.addListener("backButton", () => {
    const openDialogs = document.querySelectorAll("dialog[open]");
    const openDialog = openDialogs.length > 0
      ? (openDialogs[openDialogs.length - 1] as HTMLDialogElement)
      : null;
    if (openDialog) {
      const closeBtn = openDialog.querySelector<HTMLButtonElement>(
        'button[aria-label*="Close"], button[aria-label*="close"], .dialog-header button, .cs-tv-controls .btn-danger',
      );
      if (closeBtn) {
        closeBtn.click();
      } else {
        openDialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      }
      return;
    }

    const mentorDrawer = document.querySelector('.mentor-drawer[data-state="open"]');
    if (mentorDrawer) {
      const closeMentor = mentorDrawer.querySelector<HTMLButtonElement>(
        '.mentor-drawer-header button[aria-label*="Close"]',
      );
      if (closeMentor) {
        closeMentor.click();
        return;
      }
    }

    const hash = window.location.hash.replace("#", "").trim().toLowerCase();
    if (hash && hash !== "map") {
      window.location.hash = "map";
      return;
    }

    CapApp.exitApp().catch(() => {});
  }).catch(() => {});
}
