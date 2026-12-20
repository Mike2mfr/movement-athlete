package com.mikemassiera.projectmastery;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

// All five home-screen widgets. The app pushes its data as JSON (widgetData); the widgets
// draw from it with no network, and daily-protocol ticks made here go back to the app once.
public class Widgets {
    static final String P = "pm_widgets";
    static final String A_REST = "com.mikemassiera.projectmastery.REST";
    static final String A_STOP = "com.mikemassiera.projectmastery.REST_STOP";
    static final String A_END = "com.mikemassiera.projectmastery.REST_END";
    static final String A_TICK = "com.mikemassiera.projectmastery.TICK";
    static final int[] DOT = {R.id.d0, R.id.d1, R.id.d2, R.id.d3, R.id.d4, R.id.d5, R.id.d6};
    static final int[] DLB = {R.id.l0, R.id.l1, R.id.l2, R.id.l3, R.id.l4, R.id.l5, R.id.l6};
    static final int[] SR = {R.id.s0, R.id.s1, R.id.s2, R.id.s3, R.id.s4};
    static final int[] SK = {R.id.k0, R.id.k1, R.id.k2, R.id.k3, R.id.k4};
    static final int[] SV = {R.id.v0, R.id.v1, R.id.v2, R.id.v3, R.id.v4};

    static SharedPreferences sp(Context c) { return c.getSharedPreferences(P, Context.MODE_PRIVATE); }
    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }
    static JSONObject data(Context c) { try { return new JSONObject(sp(c).getString("data", "{}")); } catch (Exception e) { return new JSONObject(); } }
    static int pf() { return Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE : PendingIntent.FLAG_UPDATE_CURRENT; }

    static synchronized void saveData(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            SharedPreferences.Editor e = sp(c).edit().putString("data", json);
            JSONObject days = o.optJSONObject("days");
            if (days != null) {
                JSONArray names = days.names();
                for (int i = 0; names != null && i < names.length(); i++) {
                    String d = names.getString(i);
                    JSONArray dd = days.getJSONObject(d).optJSONArray("dd");
                    e.putString("dd:" + d, dd != null ? dd.toString() : "[]");
                }
            }
            e.apply();
        } catch (Exception ex) { return; }
        renderAll(c);
        refreshDailyList(c);
    }

    static synchronized String takeTicks(Context c) {
        String t = sp(c).getString("ticks", "[]");
        sp(c).edit().putString("ticks", "[]").apply();
        return t;
    }

    static void renderAll(Context c) { for (String k : new String[]{"today", "rest", "daily", "streak", "skills"}) render(c, k); }

    static Class<?> cls(String k) {
        switch (k) {
            case "today": return TodayWidget.class;
            case "rest": return RestWidget.class;
            case "daily": return DailyWidget.class;
            case "streak": return StreakWidget.class;
            default: return SkillsWidget.class;
        }
    }

    static void render(Context c, String k) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, cls(k)));
        if (ids == null || ids.length == 0) return;
        RemoteViews v;
        try {
            switch (k) {
                case "today": v = today(c); break;
                case "rest": v = rest(c); break;
                case "daily": v = daily(c); break;
                case "streak": v = streak(c); break;
                default: v = skills(c);
            }
        } catch (Exception e) { return; }
        m.updateAppWidget(ids, v);
    }

    static PendingIntent open(Context c, String action, int code) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (action != null) i.putExtra("pm_action", action);
        return PendingIntent.getActivity(c, code, i, pf());
    }

    static PendingIntent bc(Context c, Class<?> to, String action, int code, String key, String val) {
        Intent i = new Intent(c, to).setAction(action);
        if (key != null) i.putExtra(key, val);
        return PendingIntent.getBroadcast(c, code, i, pf());
    }

    // ---------- 1. Today ----------
    static RemoteViews today(Context c) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_today);
        JSONObject days = data(c).optJSONObject("days"), d = days != null ? days.optJSONObject(today()) : null;
        v.setOnClickPendingIntent(R.id.root, open(c, null, 10));
        if (d == null) {
            v.setTextViewText(R.id.eb, "Project Mastery");
            v.setTextViewText(R.id.title, "Open the app");
            v.setTextViewText(R.id.sub, "It loads today's session into this widget.");
            v.setViewVisibility(R.id.bar, View.GONE);
            v.setViewVisibility(R.id.btns, View.GONE);
            return v;
        }
        v.setTextViewText(R.id.eb, d.optString("eb"));
        v.setTextViewText(R.id.title, d.optString("title"));
        v.setTextViewText(R.id.sub, d.optString("sub"));
        int tot = d.optInt("total"), dn = d.optInt("done");
        boolean train = d.optBoolean("train");
        v.setViewVisibility(R.id.bar, train && tot > 0 ? View.VISIBLE : View.GONE);
        v.setProgressBar(R.id.bar, 100, tot > 0 ? Math.round(dn * 100f / tot) : 0, false);
        v.setViewVisibility(R.id.btns, View.VISIBLE);
        v.setViewVisibility(R.id.go, train ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.go, tot > 0 && dn >= tot ? "✓  Session done" : dn > 0 ? "▶  Continue workout" : "▶  Start workout");
        v.setOnClickPendingIntent(R.id.go, open(c, "workout", 11));
        v.setOnClickPendingIntent(R.id.pain, open(c, "pain", 12));
        return v;
    }

    // ---------- 2. Rest timer ----------
    static RemoteViews rest(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_rest);
        SharedPreferences s = sp(c);
        long end = s.getLong("rest_end", 0), now = System.currentTimeMillis();
        int[] ids = {R.id.r60, R.id.r90, R.id.r120};
        int[] secs = {60, 90, 120};
        for (int i = 0; i < 3; i++) v.setOnClickPendingIntent(ids[i], bc(c, RestWidget.class, A_REST, 20 + i, "s", String.valueOf(secs[i])));
        v.setOnClickPendingIntent(R.id.stop, bc(c, RestWidget.class, A_STOP, 24, null, null));
        v.setOnClickPendingIntent(R.id.lbl, open(c, null, 25));
        if (end > now) {
            long base = SystemClock.elapsedRealtime() + (end - now);
            v.setChronometer(R.id.chr, base, null, true);
            if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.chr, true);
            v.setViewVisibility(R.id.chr, View.VISIBLE);
            v.setViewVisibility(R.id.idle, View.GONE);
            v.setViewVisibility(R.id.stop, View.VISIBLE);
            v.setTextViewText(R.id.lbl, "Resting · " + s.getInt("rest_len", 0) + "s");
        } else {
            boolean justDone = end > 0 && now - end < 90000;
            v.setChronometer(R.id.chr, SystemClock.elapsedRealtime(), null, false);
            v.setViewVisibility(R.id.chr, View.GONE);
            v.setViewVisibility(R.id.idle, View.VISIBLE);
            v.setTextViewText(R.id.idle, justDone ? "Go ✓" : "Tap a time");
            v.setViewVisibility(R.id.stop, View.GONE);
            v.setTextViewText(R.id.lbl, justDone ? "Rest done: next set" : "Rest timer");
        }
        return v;
    }

    static void restStart(Context c, int secs) {
        long end = System.currentTimeMillis() + secs * 1000L;
        sp(c).edit().putLong("rest_end", end).putInt("rest_len", secs).apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = bc(c, RestWidget.class, A_END, 26, null, null);
        // a small window keeps it on time without the exact-alarm permission
        if (am != null) am.setWindow(AlarmManager.RTC_WAKEUP, end, 1500, pi);
        render(c, "rest");
    }

    static void restStop(Context c, boolean finished) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(bc(c, RestWidget.class, A_END, 26, null, null));
        sp(c).edit().putLong("rest_end", finished ? System.currentTimeMillis() : 0).apply();
        if (finished) buzz(c);
        render(c, "rest");
    }

    static void buzz(Context c) {
        try {
            Vibrator vb = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            long[] pat = {0, 350, 150, 350, 150, 600};
            if (vb == null) return;
            if (Build.VERSION.SDK_INT >= 26) vb.vibrate(VibrationEffect.createWaveform(pat, -1)); else vb.vibrate(pat, -1);
        } catch (Exception e) {}
    }

    // ---------- 3. Daily protocol ----------
    static JSONArray ddOf(Context c, String d) { try { return new JSONArray(sp(c).getString("dd:" + d, "[]")); } catch (Exception e) { return new JSONArray(); } }
    static boolean has(JSONArray a, int i) { for (int k = 0; k < a.length(); k++) if (a.optInt(k, -1) == i) return true; return false; }

    static JSONArray dailyItems(Context c) {
        JSONObject days = data(c).optJSONObject("days"), d = days != null ? days.optJSONObject(today()) : null;
        JSONArray it = d != null ? d.optJSONArray("daily") : null;
        return it != null ? it : new JSONArray();
    }

    static RemoteViews daily(Context c) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_daily);
        String t = today();
        JSONArray items = dailyItems(c), dd = ddOf(c, t);
        int done = 0;
        for (int i = 0; i < items.length(); i++) if (has(dd, items.getJSONObject(i).optInt("i", i))) done++;
        v.setTextViewText(R.id.eb, items.length() > 0 ? "Daily protocol · " + done + "/" + items.length() : "Daily protocol");
        v.setOnClickPendingIntent(R.id.eb, open(c, null, 30));
        v.setTextViewText(R.id.empty, data(c).optJSONObject("days") == null ? "Open the app once to load today's items." : "Nothing on the daily protocol today.");
        Intent svc = new Intent(c, DailyService.class);
        svc.setData(android.net.Uri.parse("pm://daily/" + t));
        v.setRemoteAdapter(R.id.list, svc);
        v.setEmptyView(R.id.list, R.id.empty);
        Intent tpl = new Intent(c, DailyWidget.class).setAction(A_TICK);
        int fl = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE : PendingIntent.FLAG_UPDATE_CURRENT;
        v.setPendingIntentTemplate(R.id.list, PendingIntent.getBroadcast(c, 41, tpl, fl));
        return v;
    }

    static void refreshDailyList(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, DailyWidget.class));
        if (ids != null && ids.length > 0) m.notifyAppWidgetViewDataChanged(ids, R.id.list);
    }

    static synchronized void tick(Context c, String key) {
        try {
            String[] p = key.split("\\|");
            String d = p[0]; int idx = Integer.parseInt(p[1]);
            JSONArray dd = ddOf(c, d), out = new JSONArray();
            boolean on = !has(dd, idx);
            for (int k = 0; k < dd.length(); k++) if (dd.optInt(k, -1) != idx) out.put(dd.optInt(k));
            if (on) out.put(idx);
            JSONArray ticks = new JSONArray(sp(c).getString("ticks", "[]"));
            ticks.put(new JSONObject().put("d", d).put("i", idx).put("on", on));
            sp(c).edit().putString("dd:" + d, out.toString()).putString("ticks", ticks.toString()).apply();
        } catch (Exception e) {}
        render(c, "daily");
        refreshDailyList(c);
    }

    // ---------- 4. Week streak ----------
    static RemoteViews streak(Context c) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_streak);
        v.setOnClickPendingIntent(R.id.root, open(c, null, 50));
        JSONObject s = data(c).optJSONObject("streak");
        String t = today();
        if (s == null) {
            v.setTextViewText(R.id.eb, "Open the app to load your week");
            v.setTextViewText(R.id.next, "");
            return v;
        }
        v.setTextViewText(R.id.eb, s.optString("eb"));
        v.setTextViewText(R.id.next, s.optString("next"));
        JSONArray cells = s.optJSONArray("cells");
        for (int i = 0; i < 7; i++) {
            JSONObject cl = cells != null ? cells.optJSONObject(i) : null;
            if (cl == null) { v.setViewVisibility(DOT[i], View.INVISIBLE); continue; }
            String st = cl.optString("s"), d = cl.optString("d");
            boolean isToday = d.equals(t);
            if (d.compareTo(t) > 0) st = "future";
            int bg = R.drawable.dot; String mark = "";
            if (st.equals("done")) { bg = R.drawable.dot_on; mark = "✓"; }
            else if (st.equals("xtr")) { bg = R.drawable.dot_x; mark = "+"; }
            else if (isToday) bg = R.drawable.dot_today;
            else if (st.equals("miss")) mark = "·";
            else if (st.equals("rest")) mark = "";
            v.setViewVisibility(DOT[i], View.VISIBLE);
            v.setInt(DOT[i], "setBackgroundResource", bg);
            v.setTextViewText(DOT[i], mark);
            v.setTextColor(DOT[i], bg == R.drawable.dot ? 0xA6E9E6DF : 0xFF15181D);
            v.setTextViewText(DLB[i], cl.optString("l"));
        }
        return v;
    }

    // ---------- 5. Skills ----------
    static RemoteViews skills(Context c) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_skills);
        v.setOnClickPendingIntent(R.id.root, open(c, "progress", 60));
        JSONArray sk = data(c).optJSONArray("skills");
        int n = sk == null ? 0 : Math.min(sk.length(), SR.length);
        v.setViewVisibility(R.id.empty, n == 0 ? View.VISIBLE : View.GONE);
        for (int i = 0; i < SR.length; i++) {
            if (i >= n) { v.setViewVisibility(SR[i], View.GONE); continue; }
            JSONArray r = sk.getJSONArray(i);
            v.setViewVisibility(SR[i], View.VISIBLE);
            v.setTextViewText(SK[i], r.optString(0));
            v.setTextViewText(SV[i], r.optString(1));
        }
        return v;
    }

    // ---------- broadcasts from widget buttons ----------
    static boolean handle(Context c, Intent i) {
        String a = i.getAction();
        if (a == null) return false;
        switch (a) {
            case A_REST:
                try { restStart(c, Integer.parseInt(i.getStringExtra("s"))); } catch (Exception e) {}
                return true;
            case A_STOP: restStop(c, false); return true;
            case A_END: restStop(c, true); return true;
            case A_TICK: tick(c, i.getStringExtra("k")); return true;
            default: return false;
        }
    }
}
