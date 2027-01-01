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
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.regex.Pattern;

public class MainActivity extends BridgeActivity {
    private volatile String lastPushedInsetKey = "";
    private volatile int lastPushedInsetWvId = 0;
    private static final Pattern HEX_COLOR_RE = Pattern.compile("^#[0-9a-fA-F]{6}$");
    private static final String UI_PREFS = "deck_ui_prefs";
    private static final String KEY_IS_DARK = "isDark";
    private static final String KEY_BG_HEX = "bgHex";

    private volatile boolean activeIsDark;
    private volatile int activeBgColor;
    private volatile int lastTopDp = 28;
    private volatile int lastBottomDp = 0;
    private volatile int lastLeftDp = 0;
    private volatile int lastRightDp = 0;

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
                DeckSecureVault deckVault = new DeckSecureVault(this, webView);
                webView.addJavascriptInterface(deckVault, "DeckSecureVault");
                webView.postDelayed(() -> deckVault.syncFromPeersAsync(false), 1800);
                dispatchOAuthDeepLink(getIntent());
                installWindowInsetsBridge();
                // Re-apply after Capacitor SystemBars.initSystemBars() posts its default theme sync
                webView.post(() -> {
                    applyWindowSurface(activeIsDark, activeBgColor);
                    refreshSafeAreaInsets();
                });
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        applyWindowSurface(activeIsDark, activeBgColor);
        refreshSafeAreaInsets();
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        // Re-apply user's chosen DeutschDeck palette after Capacitor SystemBars resets to OS default
        applyWindowSurface(activeIsDark, activeBgColor);
        refreshSafeAreaInsets();
    }

    private void installWindowInsetsBridge() {
        Window window = getWindow();
        if (window == null) return;
        View decor = window.getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
            applyInsetsToCss(insets);
            return insets;
        });
        ViewCompat.requestApplyInsets(decor);
    }

    private void refreshSafeAreaInsets() {
        Window window = getWindow();
        if (window == null) return;
        View decor = window.getDecorView();
        WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(decor);
        if (insets != null) {
            applyInsetsToCss(insets);
        } else {
            injectSafeAreaCss(lastTopDp, lastBottomDp, lastLeftDp, lastRightDp);
        }
    }

    private void applyInsetsToCss(WindowInsetsCompat insets) {
        Insets topInsets = insets.getInsets(
                WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout()
        );
        Insets navInsets = insets.getInsets(WindowInsetsCompat.Type.navigationBars());
        float density = getResources().getDisplayMetrics().density;
        if (density <= 0f) density = 1f;
        int topDp = Math.max(28, Math.round(topInsets.top / density));
        int bottomDp = Math.max(0, Math.round(navInsets.bottom / density));
        int leftDp = Math.max(0, Math.round(Math.max(topInsets.left, navInsets.left) / density));
        int rightDp = Math.max(0, Math.round(Math.max(topInsets.right, navInsets.right) / density));
        lastTopDp = topDp;
        lastBottomDp = bottomDp;
        lastLeftDp = leftDp;
        lastRightDp = rightDp;
        injectSafeAreaCss(topDp, bottomDp, leftDp, rightDp);
    }

    private void injectSafeAreaCss(int topDp, int bottomDp, int leftDp, int rightDp) {
        if (this.bridge == null || this.bridge.getWebView() == null) return;
        final WebView targetWv = this.bridge.getWebView();
        final String key = topDp + "," + bottomDp + "," + leftDp + "," + rightDp;
        final int wvId = System.identityHashCode(targetWv);
        if (wvId == lastPushedInsetWvId && key.equals(lastPushedInsetKey)) return;
        lastPushedInsetWvId = wvId;
        lastPushedInsetKey = key;
        final String js = "(function(){var s=document.documentElement.style;"
                + "s.setProperty('--safe-top','" + topDp + "px');"
                + "s.setProperty('--safe-bottom','" + bottomDp + "px');"
                + "s.setProperty('--safe-left','" + leftDp + "px');"
                + "s.setProperty('--safe-right','" + rightDp + "px');"
                + "s.setProperty('--safe-area-inset-top','" + topDp + "px');"
                + "s.setProperty('--safe-area-inset-bottom','" + bottomDp + "px');"
                + "s.setProperty('--safe-area-inset-left','" + leftDp + "px');"
                + "s.setProperty('--safe-area-inset-right','" + rightDp + "px');"
                + "})();";
        targetWv.post(() -> targetWv.evaluateJavascript(js, null));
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

    private void dispatchOAuthDeepLink(Intent intent) {
        if (intent == null) return;
        Uri data = intent.getData();
        if (data == null || !"deckvault".equalsIgnoreCase(data.getScheme())) return;
        String sid = data.getQueryParameter("sessionId");
        if (sid == null || !sid.matches("^[0-9a-fA-F]{48}$")) return;
        if (this.bridge == null || this.bridge.getWebView() == null) return;
        final WebView targetWv = this.bridge.getWebView();
        final String safeSid = sid.toLowerCase();
        targetWv.post(() -> targetWv.evaluateJavascript(
                "window.__deckOAuthCallback && window.__deckOAuthCallback('" + safeSid + "');",
                null
        ));
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        dispatchOAuthDeepLink(intent);
    }
}
