package com.turantoprak.deutschdeck;

import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.regex.Pattern;

public class MainActivity extends BridgeActivity {
    private static final Pattern HEX_COLOR_RE = Pattern.compile("^#[0-9a-fA-F]{6}$");
    private static final String UI_PREFS = "deck_ui_prefs";
    private static final String KEY_IS_DARK = "isDark";
    private static final String KEY_BG_HEX = "bgHex";

    private volatile boolean activeIsDark;
    private volatile int activeBgColor;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppUpdaterPlugin.class);
        super.onCreate(savedInstanceState);

        SharedPreferences uiPrefs = getSharedPreferences(UI_PREFS, MODE_PRIVATE);
        boolean systemDark = (getResources().getConfiguration().uiMode
                & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        activeIsDark = uiPrefs.contains(KEY_IS_DARK) ? uiPrefs.getBoolean(KEY_IS_DARK, systemDark) : systemDark;
        String savedHex = uiPrefs.getString(KEY_BG_HEX, null);
        if (savedHex == null || !HEX_COLOR_RE.matcher(savedHex).matches()) {
            savedHex = activeIsDark ? "#0f0f0e" : "#f2eee4";
        }
        activeBgColor = Color.parseColor(savedHex);
        applyWindowSurface(activeIsDark, activeBgColor);

        if (this.bridge != null) {
            String otaPath = AppUpdaterPlugin.prepareStartupBundlePath(this);
            if (otaPath != null) {
                this.bridge.setServerBasePath(otaPath);
            }
            WebView webView = this.bridge.getWebView();
            if (webView != null) {
                webView.setBackgroundColor(activeBgColor);
                webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
                webView.setVerticalScrollBarEnabled(false);
                webView.setHorizontalScrollBarEnabled(false);
                webView.addJavascriptInterface(new DeckUpdateBridge(), "DeckUpdateBridge");
                webView.addJavascriptInterface(new DeckSecureVault(this), "DeckSecureVault");
                // Re-apply after Capacitor SystemBars.initSystemBars() posts its default theme sync
                webView.post(() -> applyWindowSurface(activeIsDark, activeBgColor));
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        applyWindowSurface(activeIsDark, activeBgColor);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        // Re-apply user's chosen DeutschDeck palette after Capacitor SystemBars resets to OS default
        applyWindowSurface(activeIsDark, activeBgColor);
    }

    @SuppressWarnings("deprecation")
    private void applyWindowSurface(boolean isDark, int bgColor) {
        Window window = getWindow();
        if (window == null) return;
        View decor = window.getDecorView();
        decor.setBackgroundColor(bgColor);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
            window.setStatusBarColor(bgColor);
            window.setNavigationBarColor(bgColor);
        }
        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(window, decor);
        controller.setAppearanceLightStatusBars(!isDark);
        controller.setAppearanceLightNavigationBars(!isDark);
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setBackgroundColor(bgColor);
        }
    }

    public class DeckUpdateBridge {
        @JavascriptInterface
        public String getInstallerPackage() {
            try {
                PackageManager pm = getPackageManager();
                String pkg = getPackageName();
                String installer;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    installer = pm.getInstallSourceInfo(pkg).getInstallingPackageName();
                } else {
                    installer = pm.getInstallerPackageName(pkg);
                }
                return installer != null ? installer : "";
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean openExternalUrl(String url) {
            if (url == null || !url.startsWith("https://")) return false;
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean setSystemTheme(boolean isDark, String bgHex) {
            if (bgHex == null || !HEX_COLOR_RE.matcher(bgHex).matches()) return false;
            final int parsed = Color.parseColor(bgHex);
            activeIsDark = isDark;
            activeBgColor = parsed;
            getSharedPreferences(UI_PREFS, MODE_PRIVATE)
                    .edit()
                    .putBoolean(KEY_IS_DARK, isDark)
                    .putString(KEY_BG_HEX, bgHex)
                    .apply();
            runOnUiThread(() -> applyWindowSurface(isDark, parsed));
            return true;
        }
    }
}
