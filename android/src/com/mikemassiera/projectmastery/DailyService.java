package com.mikemassiera.projectmastery;

import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;
import org.json.JSONArray;
import org.json.JSONObject;

// Scrolling list for the Daily protocol widget
public class DailyService extends RemoteViewsService {
    @Override public RemoteViewsFactory onGetViewFactory(Intent i) { return new F(getApplicationContext()); }

    static class F implements RemoteViewsFactory {
        final Context c; JSONArray items = new JSONArray(), dd = new JSONArray(); String day = "";
        F(Context c) { this.c = c; }
        public void onCreate() {}
        public void onDataSetChanged() { day = Widgets.today(); items = Widgets.dailyItems(c); dd = Widgets.ddOf(c, day); }
        public void onDestroy() {}
        public int getCount() { return items.length(); }
        public RemoteViews getViewAt(int p) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_daily_item);
            JSONObject it = items.optJSONObject(p);
            if (it == null) return v;
            int idx = it.optInt("i", p);
            boolean on = Widgets.has(dd, idx);
            v.setTextViewText(R.id.txt, it.optString("t"));
            v.setTextViewText(R.id.chk, on ? "✓" : "");
            v.setInt(R.id.chk, "setBackgroundResource", on ? R.drawable.dot_on : R.drawable.dot);
            v.setTextColor(R.id.txt, on ? 0x99E9E6DF : 0xFFE9E6DF);
            v.setOnClickFillInIntent(R.id.row, new Intent().putExtra("k", day + "|" + idx));
            return v;
        }
        public RemoteViews getLoadingView() { return null; }
        public int getViewTypeCount() { return 1; }
        public long getItemId(int p) { return p; }
        public boolean hasStableIds() { return true; }
    }
}
