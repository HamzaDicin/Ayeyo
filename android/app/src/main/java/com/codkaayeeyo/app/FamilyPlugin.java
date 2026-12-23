package com.codkaayeeyo.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;
import android.os.Parcelable;
import android.util.Base64;
import android.util.Log;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Private file storage, and sharing with other apps such as WhatsApp. */
@CapacitorPlugin(name = "Family")
public class FamilyPlugin extends Plugin {
    private static final long MAX_NOTE = 6_000_000;
    private static final int MAX_NOTES = 100;
    /** One thread, so writes happen in the order they were asked for. */
    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private SafeFiles files;
    private File root;
    private interface Job { void run() throws Exception; }

    @Override public void load() { root = new File(getContext().getFilesDir(), "family"); files = new SafeFiles(root); }
    @Override protected void handleOnDestroy() { work.shutdown(); }

    private void run(PluginCall call, Job job) {
        work.execute(() -> { try { job.run(); } catch (Exception e) { call.reject(String.valueOf(e.getMessage()), SafeFiles.isFull(e) ? "FULL" : "FAILED"); } });
    }
    @PluginMethod public void read(PluginCall call) {
        run(call, () -> { byte[] d = files.read(call.getString("path", "")); JSObject o = new JSObject(); if (d != null) o.put("data", Base64.encodeToString(d, Base64.NO_WRAP)); call.resolve(o); });
    }
    @PluginMethod public void write(PluginCall call) {
        run(call, () -> { files.write(call.getString("path", ""), Base64.decode(call.getString("data", ""), Base64.NO_WRAP)); call.resolve(); });
    }
    @PluginMethod public void remove(PluginCall call) { run(call, () -> { files.remove(call.getString("path", "")); call.resolve(); }); }
    @PluginMethod public void list(PluginCall call) {
        run(call, () -> { JSArray a = new JSArray(); for (String p : files.list(call.getString("prefix", ""))) a.put(p); JSObject o = new JSObject(); o.put("paths", a); call.resolve(o); });
    }

    @PluginMethod public void shareText(PluginCall call) {
        send(call, new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, call.getString("text", "")));
    }
    @PluginMethod public void shareFile(PluginCall call) {
        try {
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", files.file(call.getString("path", "")));
            Intent i = new Intent(Intent.ACTION_SEND).setType(call.getString("type", "application/octet-stream")).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(ClipData.newRawUri("", uri));
            send(call, i);
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage()), "FAILED"); }
    }
    private void send(PluginCall call, Intent intent) {
        getActivity().runOnUiThread(() -> {
            try { getActivity().startActivity(Intent.createChooser(intent, call.getString("title", ""))); call.resolve(); } catch (ActivityNotFoundException e) { call.reject("No app can share this", "FAILED"); }
        });
    }
    @PluginMethod public void leave(PluginCall call) { getActivity().moveTaskToBack(true); call.resolve(); }

    /** Another app shared one or more sounds. They are copied at once, because the permission to read them ends soon. */
    @Override protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        String action = intent == null ? null : intent.getAction();
        boolean many = Intent.ACTION_SEND_MULTIPLE.equals(action);
        if (!many && !Intent.ACTION_SEND.equals(action)) return;
        // Android hands over the same share again when the app is reopened from the list of recent apps.
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        List<Uri> uris = new ArrayList<>();
        try {
            if (many) { ArrayList<Parcelable> l = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (l != null) for (Parcelable p : l) if (p instanceof Uri) uris.add((Uri) p); }
            else { Parcelable p = intent.getParcelableExtra(Intent.EXTRA_STREAM); if (p instanceof Uri) uris.add((Uri) p); }
        } catch (RuntimeException e) { /* A broken share from another app: reported below as nothing to read. */ }
        intent.setAction(Intent.ACTION_MAIN); // Handled, also when the screen is rebuilt.
        work.execute(() -> receive(uris));
    }
    private void receive(List<Uri> uris) {
        String error = uris.isEmpty() ? "damaged" : null; long now = System.currentTimeMillis();
        for (int i = 0; i < Math.min(uris.size(), MAX_NOTES); i++) {
            Uri uri = uris.get(i);
            // Only what other apps offer on purpose, never a path into this app's own files.
            if (!ContentResolver.SCHEME_CONTENT.equals(uri.getScheme()) || String.valueOf(uri.getAuthority()).endsWith(getContext().getPackageName() + ".fileprovider")) { error = "damaged"; continue; }
            try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                if (in == null) throw new IOException("Empty");
                files.copy(String.format(Locale.ROOT, "inbox/%013d-%03d", now, i), in, MAX_NOTE);
            } catch (Exception e) { Log.w("Family", "Could not read what was shared", e); error = e instanceof SafeFiles.TooLarge ? "long" : SafeFiles.isFull(e) ? "full" : "damaged"; }
        }
        JSObject o = new JSObject(); if (error != null) o.put("error", error);
        // Kept until the game is listening, because a share can be what starts the app.
        notifyListeners("shared", o, true);
    }
}
