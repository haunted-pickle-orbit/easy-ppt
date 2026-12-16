package io.github.haunted_pickle_orbit.haodu;

import android.app.AlertDialog;
import android.net.Uri;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;

// User-initiated release lookup only. No automatic installation or project uploads.
final class Updates {
    private static final String REPO = "haunted-pickle-orbit/easy-ppt";
    private final MainActivity activity;
    private boolean busy;

    Updates(MainActivity activity) { this.activity = activity; }

    void check() {
        if (busy) return;
        busy = true;
        activity.toast("正在检查昊好读的新版本…");
        new Thread(() -> {
            try {
                String current = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0).versionName;
                String latest = readTag().replaceFirst("^[vV]", "");
                boolean available = newer(latest, current);
                activity.runOnUiThread(() -> report(current, latest, available));
            } catch (Exception error) {
                activity.runOnUiThread(() -> report(null, null, false));
            }
        }, "CheckRelease").start();
    }

    private static String readTag() throws Exception {
        URL url = new URL("https://api.github.com/repos/" + REPO + "/releases/latest");
        HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
        connection.setConnectTimeout(7000);
        connection.setReadTimeout(9000);
        connection.setInstanceFollowRedirects(false);
        connection.setRequestProperty("User-Agent", "Haodu-Android");
        connection.setRequestProperty("Accept", "application/vnd.github+json");
        try {
            if (connection.getResponseCode() != 200) throw new IOException();
            try (InputStream in = connection.getInputStream()) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (bytes.size() + n > 1024 * 1024) throw new IOException();
                    bytes.write(buf, 0, n);
                }
                return new JSONObject(bytes.toString("UTF-8")).getString("tag_name");
            }
        } finally { connection.disconnect(); }
    }

    static boolean newer(String available, String current) {
        String pattern = "[0-9]{1,8}\\.[0-9]{1,8}\\.[0-9]{1,8}";
        if (!available.matches(pattern) || !current.matches(pattern)) throw new IllegalArgumentException();
        String[] left = available.split("\\."), right = current.split("\\.");
        for (int i = 0; i < 3; i++) {
            int cmp = Integer.compare(Integer.parseInt(left[i]), Integer.parseInt(right[i]));
            if (cmp != 0) return cmp > 0;
        }
        return false;
    }

    private void report(String current, String latest, boolean available) {
        busy = false;
        if (activity.isDestroyed() || activity.isFinishing()) return;
        if (current != null && !available) {
            activity.toast("当前版本 " + current + "，暂无更新。");
            return;
        }
        new AlertDialog.Builder(activity)
                .setTitle(available ? "发现新版本 " + latest : "暂时无法检查更新")
                .setMessage(available ? "当前版本 " + current + "。可到 GitHub 发布页下载新版安卓安装包。"
                        : "请检查网络连接，或稍后再试。离线备课不受影响。")
                .setNegativeButton("关闭", null)
                .setPositiveButton("查看发布页", (d, w) ->
                        activity.openBrowser(Uri.parse("https://github.com/" + REPO + "/releases/latest")))
                .show();
    }
}
