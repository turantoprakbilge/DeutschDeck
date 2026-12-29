package com.turantoprak.deutschdeck;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.Process;

/**
 * Signature-protected ContentProvider exposing two-way encrypted Deck AI shared bundle
 * operations (getBundle / setBundle / clearBundle) exclusively to sibling Deck Series apps
 * signed with the exact same 4096-bit RSA release certificate.
 */
public class DeckSharedVaultProvider extends ContentProvider {
    @Override
    public boolean onCreate() {
        return true;
    }

    private void enforceSameSignature(Context ctx) {
        int callingUid = Binder.getCallingUid();
        int myUid = Process.myUid();
        if (callingUid == myUid) return;
        PackageManager pm = ctx.getPackageManager();
        if (pm.checkSignatures(myUid, callingUid) != PackageManager.SIGNATURE_MATCH) {
            throw new SecurityException("DeckSharedVaultProvider: caller signature mismatch");
        }
    }

    @Override
    public Bundle call(String method, String arg, Bundle extras) {
        Context ctx = getContext();
        if (ctx == null) return null;
        enforceSameSignature(ctx);
        DeckSecureVault vault = new DeckSecureVault(ctx);
        if ("getBundle".equals(method)) {
            Bundle out = new Bundle();
            out.putString("json", vault.getLocalSharedBundleRaw());
            return out;
        }
        if ("setBundle".equals(method)) {
            String json = extras != null ? extras.getString("json", "") : "";
            boolean ok = vault.setSharedBundleInternal(json, false);
            Bundle out = new Bundle();
            out.putBoolean("ok", ok);
            return out;
        }
        if ("clearBundle".equals(method)) {
            boolean ok = vault.clearSharedBundle();
            Bundle out = new Bundle();
            out.putBoolean("ok", ok);
            return out;
        }
        return null;
    }

    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}