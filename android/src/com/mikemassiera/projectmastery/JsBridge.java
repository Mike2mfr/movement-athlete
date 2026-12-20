package com.mikemassiera.projectmastery;

import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.nio.charset.Charset;

public class JsBridge {
    final MainActivity a;
    JsBridge(MainActivity a) { this.a = a; }

    @JavascriptInterface public void keepScreenOn(boolean on) { a.screenOn(on); }
    @JavascriptInterface public void saveBase64(String name, String type, String b64) { a.save(name, type, Base64.decode(b64, 0)); }
    @JavascriptInterface public void saveText(String name, String type, String text) { a.save(name, type, text.getBytes(Charset.forName("UTF-8"))); }

    // home-screen widgets: the app sends its data; widget ticks come back once
    @JavascriptInterface public void widgetData(String json) { Widgets.saveData(a.getApplicationContext(), json); }
    @JavascriptInterface public String widgetTicks() { return Widgets.takeTicks(a.getApplicationContext()); }
    @JavascriptInterface public int widgetVersion() { return 1; }
}
