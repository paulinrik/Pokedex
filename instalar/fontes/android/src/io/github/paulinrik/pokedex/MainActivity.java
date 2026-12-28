package io.github.paulinrik.pokedex;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final String URL = "https://paulinrik.github.io/Pokedex/";

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        WebView web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView v, WebResourceRequest pedido, WebResourceError erro) {
                if (pedido.isForMainFrame()) {
                    v.loadData("<meta charset=utf-8><p style='font:18px sans-serif;padding:24px'>"
                        + "Sem conexão. Conecte à internet e abra o app de novo.</p>",
                        "text/html; charset=utf-8", "utf-8");
                }
            }
        });
        setContentView(web);
        web.loadUrl(URL);
    }
}
