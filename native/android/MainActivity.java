package io.github.ricardoalves.repairatlas;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;

public class MainActivity extends Activity {
    private WebView view;
    private ValueCallback<Uri[]> upload;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setAllowFileAccess(false);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request){
                Uri url = request.getUrl();
                if (request.isForMainFrame() && "https".equals(url.getScheme())){
                    Intent intent = new Intent(Intent.ACTION_VIEW,url);
                    if (intent.resolveActivity(getPackageManager()) != null) startActivity(intent);
                }
                return true;
            }
        });
        view.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView web, ValueCallback<Uri[]> callback, FileChooserParams params){
                if (upload != null) upload.onReceiveValue(null);
                upload = callback;
                try { startActivityForResult(params.createIntent(), 1); return true; }
                catch (android.content.ActivityNotFoundException e) { upload = null; return false; }
            }
        });
        view.setOnApplyWindowInsetsListener((v,insets)->{
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(view);
        view.loadUrl("file:///android_asset/index.html");
    }
    @Override protected void onActivityResult(int code,int result,Intent intent){
        super.onActivityResult(code,result,intent);
        if (code == 1 && upload != null){
            upload.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,intent));
            upload=null;
        }
    }
    @Override public void onDestroy(){
        if (upload != null) upload.onReceiveValue(null);
        view.destroy();
        super.onDestroy();
    }
}
