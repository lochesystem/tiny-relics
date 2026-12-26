package com.lochesystem.tinyrelics;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.window.OnBackInvokedDispatcher;
import java.io.*;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String ROOT = "https://appassets.androidplatform.net/";
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        // WebView otherwise paints its play badge while decoding the first frame.
        game.setWebChromeClient(new WebChromeClient() {
            @Override public android.graphics.Bitmap getDefaultVideoPoster() {
                return android.graphics.Bitmap.createBitmap(1, 1, android.graphics.Bitmap.Config.ARGB_8888);
            }
        });
        game.setBackgroundColor(0xff21132c);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        game.setWebViewClient(new LocalFiles(getAssets()));
        setContentView(game);
        game.requestFocus();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        immersive();
        game.loadUrl(ROOT + "index.html");
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bar = getWindow().getInsetsController();
            if (bar != null) {
                bar.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bar.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }
    private void back() {
        game.evaluateJavascript("window.tinyBack?.()", value -> {
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed() { back(); }
    @Override protected void onPause() {
        game.evaluateJavascript("window.tinyPause?.()", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        immersive();
    }
    @Override protected void onDestroy() {
        ((ViewGroup)game.getParent()).removeView(game);
        game.destroy();
        super.onDestroy();
    }

    // Serve the embedded build from a secure origin so modules and saves work offline.
    private static final class LocalFiles extends WebViewClient {
        private final android.content.res.AssetManager assets;
        LocalFiles(android.content.res.AssetManager assets) { this.assets = assets; }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            String path = req.getUrl().getPath();
            if (req.getUrl().toString().startsWith(ROOT) && path != null && !path.contains("..")) {
                try {
                    String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
                    String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    switch (ext) {
                        case "js": mime = "text/javascript"; break;
                        case "css": mime = "text/css"; break;
                        case "woff": case "woff2": mime = "font/" + ext; break;
                        case "webmanifest": mime = "application/manifest+json"; break;
                        case "webm": case "mp4": mime = "video/" + ext; break;
                        case "mp3": mime = "audio/mpeg"; break;
                    }
                    if (mime == null) mime = "application/octet-stream";
                    return new WebResourceResponse(mime, mime.startsWith("text/") ? "UTF-8" : null,
                        assets.open("public" + path));
                } catch (IOException ignored) { }
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);
        }
    }
}
