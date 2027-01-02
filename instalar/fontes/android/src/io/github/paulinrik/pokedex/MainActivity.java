package io.github.paulinrik.pokedex;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Mostra o app que está dentro do APK (assets), sem precisar de internet.
 * O endereço continua o do site, para a lista salva ser a mesma das versões antigas.
 */
public class MainActivity extends Activity {
    private WebView web;

    private static final String SITE = "https://paulinrik.github.io/Pokedex/";
    private static final String SPRITES =
        "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        // O service worker salvo pela versão antiga também precisa ler do APK
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest pedido) {
                return local(pedido.getUrl());
            }
        });
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            // Links para fora do app abrem no navegador do celular
            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith(SITE)) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (ActivityNotFoundException e) {
                    // Celular sem navegador: fica no app
                }
                return true;
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest pedido) {
                return local(pedido.getUrl());
            }
        });
        setContentView(web);
        web.loadUrl(SITE);
    }

    /** Botão voltar: a página decide se há algo para fechar. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.voltar ? window.voltar() : false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String tratou) {
                if (!"true".equals(tratou)) finish();
            }
        });
    }

    /** Resposta vinda do APK, ou null para endereços que não são do app. */
    private WebResourceResponse local(Uri uri) {
        String url = uri.toString().split("[?#]")[0];
        String arquivo;
        if (url.startsWith(SITE)) {
            String resto = url.substring(SITE.length());
            arquivo = "www/" + (resto.length() == 0 ? "index.html" : resto);
        } else if (url.startsWith(SPRITES)) {
            String resto = url.substring(SPRITES.length());
            if (resto.startsWith("other/home/")) resto = resto.replace(".png", ".webp");
            arquivo = "sprites/" + resto;
        } else {
            return null;
        }
        Map<String, String> cabecalhos = new HashMap<String, String>();
        cabecalhos.put("Access-Control-Allow-Origin", "*");
        cabecalhos.put("Cache-Control", "no-cache");
        try {
            return new WebResourceResponse(tipo(arquivo), "utf-8", 200, "OK", cabecalhos,
                getAssets().open(arquivo));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", cabecalhos,
                new ByteArrayInputStream(new byte[0]));
        }
    }

    private static String tipo(String arquivo) {
        if (arquivo.endsWith(".html")) return "text/html";
        if (arquivo.endsWith(".js")) return "text/javascript";
        if (arquivo.endsWith(".css")) return "text/css";
        if (arquivo.endsWith(".json")) return "application/json";
        if (arquivo.endsWith(".webmanifest")) return "application/manifest+json";
        if (arquivo.endsWith(".webp")) return "image/webp";
        return "image/png";
    }
}
