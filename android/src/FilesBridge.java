package io.github.haunted_pickle_orbit.haodu;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.UUID;

public final class FilesBridge {
    static final int CREATE = 41;
    private final MainActivity activity;
    private final Updates updates;
    private File file;
    private String token;
    private long remaining;
    private boolean share;
    private FileOutputStream stream;
    private boolean copying;

    FilesBridge(MainActivity activity) {
        this.activity = activity;
        updates = new Updates(activity);
        SharedFile.prune(activity);
    }

    @JavascriptInterface public void fullscreen(boolean active) {
        activity.runOnUiThread(() -> activity.fullscreen(active));
    }

    @JavascriptInterface public void checkUpdate() {
        activity.runOnUiThread(updates::check);
    }

    @JavascriptInterface public synchronized String start(String name, long size, boolean send) {
        if (token != null || size <= 0 || size > 192L * 1024 * 1024 || name == null) return "";
        name = name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "").trim();
        if (name.length() > 80 || SharedFile.mime(name) == null) return "";
        token = UUID.randomUUID().toString();
        file = new File(new File(SharedFile.folder(activity), token), name);
        remaining = size;
        share = send;
        try {
            if (!file.getParentFile().mkdirs()) throw new IOException();
            stream = new FileOutputStream(file);
            return token;
        } catch (IOException e) {
            clear(false);
            return "";
        }
    }

    @JavascriptInterface public synchronized boolean append(String id, String data) {
        if (stream == null || !token.equals(id) || data == null || data.length() > 262144) return false;
        try {
            byte[] bytes = Base64.decode(data, Base64.NO_WRAP);
            if (bytes.length > remaining) return false;
            stream.write(bytes);
            remaining -= bytes.length;
            return true;
        } catch (IOException | IllegalArgumentException e) { return false; }
    }

    @JavascriptInterface public synchronized boolean finish(String id) {
        if (stream == null || !token.equals(id) || remaining != 0) return false;
        try { stream.close(); }
        catch (IOException failure) { return false; }
        stream = null;
        activity.runOnUiThread(() -> launch(id));
        return true;
    }

    @JavascriptInterface public synchronized void abort(String id) {
        if (id != null && id.equals(token) && !copying) clear(false);
    }

    private synchronized void launch(String id) {
        if (!id.equals(token) || activity.isDestroyed()) return;
        String name = file.getName(), type = SharedFile.mime(name);
        try {
            if (share) {
                Uri uri = new Uri.Builder().scheme("content").authority(activity.getPackageName() + ".share")
                        .appendPath(token).appendPath(name).build();
                Intent send = new Intent(Intent.ACTION_SEND).setType(type)
                        .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TITLE, name)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(ClipData.newUri(activity.getContentResolver(), name, uri));
                activity.startActivity(Intent.createChooser(send, "分享课件"));
                complete("ok", true);
            } else {
                Intent create = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(type).putExtra(Intent.EXTRA_TITLE, name);
                activity.startActivityForResult(create, CREATE);
            }
        } catch (RuntimeException e) {
            complete(share ? "无法打开分享面板，请先保存文件。" : "系统文件保存器不可用。", false);
        }
    }

    synchronized void saveTo(Uri uri) {
        if (token == null || stream != null || share || copying) return;
        if (uri == null) { complete("cancel", false); return; }
        copying = true;
        File source = file;
        new Thread(() -> {
            try (FileInputStream in = new FileInputStream(source);
                 OutputStream out = activity.getContentResolver().openOutputStream(uri, "w")) {
                if (out == null) throw new IOException();
                byte[] buffer = new byte[64 * 1024];
                int count;
                while ((count = in.read(buffer)) != -1) out.write(buffer, 0, count);
            } catch (IOException | RuntimeException e) {
                activity.runOnUiThread(() -> complete("文件未完整保存，请检查剩余空间或更换文件夹。", false));
                return;
            }
            activity.runOnUiThread(() -> complete("ok", false));
        }, "SaveDocument").start();
    }

    private synchronized void complete(String status, boolean keep) {
        String id = token;
        clear(keep);
        if (id != null && !activity.isDestroyed()) activity.fileResult(id, status);
    }

    private void clear(boolean keep) {
        if (stream != null) try { stream.close(); } catch (IOException ignored) { }
        if (!keep && file != null) {
            file.delete();
            file.getParentFile().delete();
        }
        copying = false;
        stream = null;
        token = null;
        file = null;
    }

    synchronized void destroy() { if (!copying) clear(false); }
}
