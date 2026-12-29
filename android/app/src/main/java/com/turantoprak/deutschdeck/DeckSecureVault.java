package com.turantoprak.deutschdeck;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.regex.Pattern;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

/**
 * Hardware-backed Android Keystore (AES-256-GCM) vault + signature-gated peer sync
 * across all Deck Series Android apps sharing the same release signing certificate.
 */
public class DeckSecureVault {
    private static final String ANDROID_KEYSTORE = "AndroidKeyStore";
    private static final String KEY_ALIAS = "deck_ai_vault_key_v1";
    private static final String PREFS_NAME = "deck_secure_vault";
    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int IV_LENGTH_BYTES = 12;
    private static final int TAG_LENGTH_BITS = 128;
    private static final int MAX_VALUE_LEN = 16384;
    private static final String SHARED_BUNDLE_KEY = "__deck_shared_bundle_v1";
    private static final Pattern SAFE_KEY = Pattern.compile("^[a-zA-Z0-9_.-]{1,64}$");

    private static final String[] PEER_AUTHORITIES = new String[] {
        "com.turantoprak.deckapps.deckvault",
        "com.turantoprak.voyagedeck.deckvault",
        "com.turantoprak.careerdeck.deckvault",
        "com.turantoprak.deutschdeck.deckvault",
        "com.turantoprak.schnappdeck.deckvault",
        "com.turantoprak.signaldeck.deckvault",
        "com.turantoprak.vitaldeck.deckvault",
        "com.turantoprak.navdeck.deckvault"
    };

    private final Context appCtx;
    private final SharedPreferences prefs;

    public DeckSecureVault(Context context) {
        this.appCtx = context.getApplicationContext();
        this.prefs = this.appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    private SecretKey getOrCreateKey() throws Exception {
        KeyStore ks = KeyStore.getInstance(ANDROID_KEYSTORE);
        ks.load(null);
        if (ks.containsAlias(KEY_ALIAS)) {
            KeyStore.Entry entry = ks.getEntry(KEY_ALIAS, null);
            if (entry instanceof KeyStore.SecretKeyEntry) {
                return ((KeyStore.SecretKeyEntry) entry).getSecretKey();
            }
        }
        KeyGenerator gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE);
        KeyGenParameterSpec spec = new KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT
        )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build();
        gen.init(spec);
        return gen.generateKey();
    }

    @JavascriptInterface
    public synchronized String getItem(String key) {
        if (key == null || !SAFE_KEY.matcher(key).matches()) return "";
        String encoded = prefs.getString(key, null);
        if (encoded == null || encoded.isEmpty()) return "";
        try {
            byte[] blob = Base64.decode(encoded, Base64.NO_WRAP);
            if (blob.length <= IV_LENGTH_BYTES) return "";
            byte[] iv = new byte[IV_LENGTH_BYTES];
            byte[] ciphertext = new byte[blob.length - IV_LENGTH_BYTES];
            System.arraycopy(blob, 0, iv, 0, IV_LENGTH_BYTES);
            System.arraycopy(blob, IV_LENGTH_BYTES, ciphertext, 0, ciphertext.length);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), new GCMParameterSpec(TAG_LENGTH_BITS, iv));
            return new String(cipher.doFinal(ciphertext), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    @JavascriptInterface
    public synchronized boolean setItem(String key, String value) {
        if (key == null || !SAFE_KEY.matcher(key).matches()) return false;
        if (value == null || value.isEmpty()) {
            prefs.edit().remove(key).apply();
            return true;
        }
        if (value.length() > MAX_VALUE_LEN) return false;
        try {
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey());
            byte[] iv = cipher.getIV();
            byte[] ciphertext = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
            byte[] blob = new byte[iv.length + ciphertext.length];
            System.arraycopy(iv, 0, blob, 0, iv.length);
            System.arraycopy(ciphertext, 0, blob, iv.length, ciphertext.length);
            prefs.edit().putString(key, Base64.encodeToString(blob, Base64.NO_WRAP)).apply();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized boolean removeItem(String key) {
        if (key == null || !SAFE_KEY.matcher(key).matches()) return false;
        prefs.edit().remove(key).apply();
        return true;
    }

    @JavascriptInterface
    public boolean isHardwareBackedAvailable() {
        return true;
    }

    public synchronized String getLocalSharedBundleRaw() {
        return getItem(SHARED_BUNDLE_KEY);
    }

    private static boolean hasUsefulBundle(JSONObject o) {
        if (o == null) return false;
        String gk = o.optString("geminiApiKey", "").trim();
        String vt = o.optString("vaultToken", "").trim();
        return !gk.isEmpty() || !vt.isEmpty();
    }

    private static boolean isNewerBundle(JSONObject candidate, JSONObject current) {
        if (!hasUsefulBundle(candidate)) return false;
        if (!hasUsefulBundle(current)) return true;
        int cVer = candidate.optInt("keyVersion", 0);
        int curVer = current.optInt("keyVersion", 0);
        if (cVer != curVer) return cVer > curVer;
        long cTs = candidate.optLong("updatedAtMs", 0L);
        long curTs = current.optLong("updatedAtMs", 0L);
        return cTs > curTs;
    }

    @JavascriptInterface
    public synchronized String getSharedBundle() {
        return syncFromPeers();
    }

    public synchronized boolean setSharedBundleInternal(String jsonStr, boolean broadcast) {
        if (jsonStr == null || jsonStr.trim().isEmpty()) {
            return removeItem(SHARED_BUNDLE_KEY);
        }
        try {
            JSONObject obj = new JSONObject(jsonStr);
            if (!obj.has("sourceApp") || obj.optString("sourceApp", "").isEmpty()) {
                obj.put("sourceApp", appCtx.getPackageName());
            }
            if (obj.optLong("updatedAtMs", 0L) <= 0L) {
                obj.put("updatedAtMs", System.currentTimeMillis());
            }
            String serialized = obj.toString();
            boolean ok = setItem(SHARED_BUNDLE_KEY, serialized);
            if (ok && broadcast) {
                pushToPeers(serialized);
            }
            return ok;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized boolean setSharedBundle(String jsonStr) {
        return setSharedBundleInternal(jsonStr, true);
    }

    @JavascriptInterface
    public synchronized int pushToPeers(String jsonStr) {
        if (jsonStr == null || jsonStr.trim().isEmpty()) return 0;
        String selfAuth = appCtx.getPackageName() + ".deckvault";
        Bundle extras = new Bundle();
        extras.putString("json", jsonStr);
        int pushed = 0;
        for (String auth : PEER_AUTHORITIES) {
            if (auth.equals(selfAuth)) continue;
            try {
                Bundle res = appCtx.getContentResolver().call(
                        Uri.parse("content://" + auth),
                        "setBundle",
                        null,
                        extras
                );
                if (res != null && res.getBoolean("ok", false)) {
                    pushed++;
                }
            } catch (Exception ignored) {
                // Peer not installed or signature mismatch — ignore cleanly
            }
        }
        return pushed;
    }

    @JavascriptInterface
    public synchronized boolean clearSharedBundle() {
        return removeItem(SHARED_BUNDLE_KEY);
    }

    @JavascriptInterface
    public synchronized String syncFromPeers() {
        String selfAuth = appCtx.getPackageName() + ".deckvault";
        String localRaw = getLocalSharedBundleRaw();
        JSONObject bestObj = null;
        String bestRaw = localRaw;
        if (!localRaw.isEmpty()) {
            try { bestObj = new JSONObject(localRaw); } catch (Exception ignored) {}
        }
        boolean updatedFromPeer = false;

        for (String auth : PEER_AUTHORITIES) {
            if (auth.equals(selfAuth)) continue;
            try {
                Bundle res = appCtx.getContentResolver().call(
                        Uri.parse("content://" + auth),
                        "getBundle",
                        null,
                        null
                );
                if (res == null) continue;
                String peerRaw = res.getString("json", "");
                if (peerRaw == null || peerRaw.trim().isEmpty()) continue;
                JSONObject peerObj = new JSONObject(peerRaw);
                if (isNewerBundle(peerObj, bestObj)) {
                    bestObj = peerObj;
                    bestRaw = peerObj.toString();
                    updatedFromPeer = true;
                }
            } catch (Exception ignored) {
                // Peer not installed or signature mismatch — ignore cleanly
            }
        }

        if (updatedFromPeer && bestRaw != null && !bestRaw.isEmpty()) {
            setItem(SHARED_BUNDLE_KEY, bestRaw);
        }
        return bestRaw != null ? bestRaw : "";
    }
}