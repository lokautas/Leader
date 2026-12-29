package game.valdoria.mandate;

import android.app.Activity;
import android.os.*;
import android.webkit.*;
import android.widget.FrameLayout;
import androidx.webkit.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.*;
import java.util.Collections;

public final class GameActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String TEST_UNIT = "ca-app-pub-3940256099942544/5224354917";
    private WebView game;
    private JavaScriptReplyProxy pending;
    private boolean foreground;
    private final Handler timer = new Handler(Looper.getMainLooper());
    private final Runnable timeout = () -> finishRequest("unavailable");

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(
                    android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return android.view.WindowInsets.CONSUMED;
            });
        }
        game = new WebView(this);
        root.addView(game);
        setContentView(root);
        game.setBackgroundColor(0xff111111);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req) {
                WebResourceResponse result = loader.shouldInterceptRequest(req.getUrl());
                if (result == null) return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);
                if (req.getUrl().getPath().endsWith(".js")) result.setMimeType("text/javascript");
                return result;
            }
        });
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(game,"MandateRewards",Collections.singleton(ORIGIN),
                (view,message,source,mainFrame,reply) -> {
                    if (mainFrame && "briefing".equals(message.getData())) requestAd(reply);
                });
        }
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        game.loadUrl(ORIGIN+"/assets/index.html");
    }
    private void requestAd(JavaScriptReplyProxy reply) {
        if (pending != null || !foreground) { reply.postMessage("unavailable"); return; }
        pending = reply;
        // A new token distinguishes retries on the same document after a timeout.
        final int request = ++sequence;
        timer.postDelayed(timeout,15000);
        MobileAds.initialize(this, status -> runOnUiThread(() -> {
            if (request!=sequence || pending==null) return;
            RewardedAd.load(this, TEST_UNIT, new AdRequest.Builder().build(), new RewardedAdLoadCallback(){
                @Override public void onAdFailedToLoad(LoadAdError error) {
                    if (request==sequence) finishRequest("unavailable");
                }
                @Override public void onAdLoaded(RewardedAd ad) {
                    if (request!=sequence || pending==null) return;
                    if (!foreground || isFinishing()) { finishRequest("unavailable"); return; }
                    timer.removeCallbacks(timeout);
                    ad.setFullScreenContentCallback(new FullScreenContentCallback(){
                        @Override public void onAdDismissedFullScreenContent(){
                            if (request==sequence) finishRequest("closed");
                        }
                        @Override public void onAdFailedToShowFullScreenContent(AdError error){
                            if (request==sequence) finishRequest("unavailable");
                        }
                    });
                    ad.show(GameActivity.this, reward -> {
                        if (request==sequence) finishRequest("earned");
                    });
                }
            });
        }));
    }
    private int sequence;
    private void finishRequest(String status) {
        timer.removeCallbacks(timeout);
        JavaScriptReplyProxy reply=pending;
        pending=null;
        if (reply!=null && !isDestroyed()) reply.postMessage(status);
    }
    private void goBack() {
        if (pending!=null) { finishRequest("closed"); return; }
        game.evaluateJavascript("window.mandateBack ? window.mandateBack() : false",
            result -> { if ("false".equals(result)) moveTaskToBack(true); });
    }
    @Override public void onBackPressed(){ goBack(); }
    @Override protected void onResume(){
        super.onResume(); foreground=true; game.onResume();
        game.evaluateJavascript("window.mandateAudio?.(true)",null);
    }
    @Override protected void onPause(){
        foreground=false;
        game.evaluateJavascript("window.mandateAudio?.(false)",null);
        game.onPause(); super.onPause();
    }
    @Override protected void onDestroy(){
        pending=null; timer.removeCallbacks(timeout);
        game.destroy(); super.onDestroy();
    }
}
