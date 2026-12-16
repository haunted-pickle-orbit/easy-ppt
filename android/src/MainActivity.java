package io.github.haunted_pickle_orbit.haodu;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String ENTRY = "https://appassets.androidplatform.net/assets/index.html";
    private static final int PICK = 40;
    private WebView web;
    private FrameLayout root;
    private FilesBridge bridge;
    private ValueCallback<Uri[]> selection;
    private boolean presenting;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(255, 253, 245));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars() |
                        WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        try {
            web = new WebView(this);
        } catch (RuntimeException error) {
            needWebView();
            return;
        }
        root.addView(web, -1, -1);
        web.setBackgroundColor(Color.rgb(255, 253, 245));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Thumbnails scale the same 1280 × 720 drawing as the main preview.
        settings.setMinimumFontSize(1);
        settings.setMinimumLogicalFontSize(1);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        web.setWebViewClient(new LocalPage());
        web.setWebChromeClient(new Picker());
        bridge = new FilesBridge(this);
        web.addJavascriptInterface(bridge, "HaoduHost");
        web.loadUrl(ENTRY);
    }

    private final class LocalPage extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            if (request.isForMainFrame() && ENTRY.equals(request.getUrl().toString())) {
                try {
                    return new WebResourceResponse("text/html", "utf-8", 200, "OK",
                            Collections.singletonMap("Cache-Control", "no-store"), getAssets().open("index.html"));
                } catch (IOException ignored) { }
            }
            // Nothing else, including remote frames, can load in the bridge-enabled WebView.
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (ENTRY.equals(uri.toString()) && request.isForMainFrame()) return false;
            if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())
                    && uri.getHost() != null) openBrowser(uri);
            return true;
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (ENTRY.equals(url)) view.evaluateJavascript(
                    "typeof HTMLDialogElement==='function' && typeof Object.hasOwn==='function' && !!window.HaoduNative",
                    ok -> { if (!"true".equals(ok)) needWebView(); });
        }
    }

    private void needWebView() {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this).setTitle("请更新系统网页组件")
                .setMessage("请从系统应用商店更新 Android System WebView 或 Chrome，然后重新打开昊好读。")
                .setPositiveButton("知道了", (dialog, which) -> finish())
                .setOnCancelListener(dialog -> finish()).show();
    }

    void openBrowser(Uri uri) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (RuntimeException e) { toast("未找到可以打开网页的浏览器。"); }
    }

    void toast(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }

    private final class Picker extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                   FileChooserParams params) {
            deliver(null);
            selection = callback;
            String types = String.join(",", params.getAcceptTypes()).toLowerCase(Locale.ROOT);
            boolean media = types.contains("image/") || types.contains("audio/") || types.contains("video/");
            boolean multiple = media && params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
            if (!media) openDocument(false, false);
            else new AlertDialog.Builder(MainActivity.this).setTitle("插入素材")
                    .setItems(new String[]{"从相册选择图片或视频", "从文件选择图片、音频或视频"},
                            (dialog, which) -> { if (which == 0) openGallery(multiple); else openDocument(true, multiple); })
                    .setOnCancelListener(dialog -> deliver(null)).show();
            return true;
        }
    }

    private void openGallery(boolean multiple) {
        Intent intent;
        if (Build.VERSION.SDK_INT >= 33) {
            intent = new Intent(MediaStore.ACTION_PICK_IMAGES);
            if (multiple) intent.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, Math.min(12, MediaStore.getPickImagesMaxLimit()));
        } else {
            intent = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "video/*"})
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple);
        }
        try { startActivityForResult(intent, PICK); }
        catch (RuntimeException unavailable) { openDocument(true, multiple); }
    }

    private void openDocument(boolean media, boolean multiple) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if (media) intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "audio/*", "video/*"})
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple);
        try { startActivityForResult(intent, PICK); }
        catch (RuntimeException unavailable) { deliver(null); toast("系统文件选择器不可用。"); }
    }

    private void deliver(Uri[] uris) {
        ValueCallback<Uri[]> target = selection;
        selection = null;
        if (target != null) target.onReceiveValue(uris);
    }

    private boolean selectedDocument(Uri uri) {
        return uri != null && "content".equals(uri.getScheme()) && uri.getAuthority() != null
                && !(getPackageName() + ".share").equals(uri.getAuthority());
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == PICK) {
            ArrayList<Uri> files = new ArrayList<>();
            ClipData clip = result == RESULT_OK && data != null ? data.getClipData() : null;
            if (clip != null && clip.getItemCount() > 12) {
                toast("每页最多添加 12 份素材，请减少选择的文件。");
            } else if (clip != null) {
                for (int i = 0; i < clip.getItemCount(); i++) {
                    Uri item = clip.getItemAt(i).getUri();
                    if (selectedDocument(item)) files.add(item);
                }
            } else if (selectedDocument(uri)) files.add(uri);
            deliver(files.isEmpty() ? null : files.toArray(new Uri[0]));
        } else if (request == FilesBridge.CREATE && bridge != null) {
            bridge.saveTo(selectedDocument(uri) ? uri : null);
        }
    }

    void fileResult(String id, String status) {
        if (web != null) web.evaluateJavascript("window.haoduFileResult(" + org.json.JSONObject.quote(id)
                + "," + org.json.JSONObject.quote(status) + ")", null);
    }

    void fullscreen(boolean active) {
        presenting = active;
        setRequestedOrientation(active ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        root.setKeepScreenOn(active);
        root.setBackgroundColor(active ? Color.BLACK : Color.rgb(255, 253, 245));
        systemBars();
    }

    private void systemBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars == null) return;
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (presenting) bars.hide(WindowInsets.Type.systemBars());
            else bars.show(WindowInsets.Type.systemBars());
            root.requestApplyInsets();
        } else {
            root.setSystemUiVisibility(presenting ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION :
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && presenting) systemBars();
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        if (presenting) systemBars();
    }

    private void handleBack() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.haoduBack && window.haoduBack()", consumed -> {
            if (presenting) fullscreen(false);
            else if (!"true".equals(consumed)) moveTaskToBack(true);
        });
    }

    @Override public void onBackPressed() { handleBack(); }

    @Override protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override protected void onDestroy() {
        deliver(null);
        if (bridge != null) bridge.destroy();
        if (web != null) {
            root.removeView(web);
            web.removeJavascriptInterface("HaoduHost");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
