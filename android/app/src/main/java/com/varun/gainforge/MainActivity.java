package com.varun.gainforge;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(GainWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // no native scroll bars on the WebView (CSS can't hide these)
        android.webkit.WebView wv = getBridge().getWebView();
        wv.setVerticalScrollBarEnabled(false);
        wv.setHorizontalScrollBarEnabled(false);
        wv.setScrollbarFadingEnabled(true);
    }
}
