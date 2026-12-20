package com.mikemassiera.projectmastery;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;

public class StreakWidget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { Widgets.render(c, "streak"); }
    @Override public void onReceive(Context c, Intent i) { if (!Widgets.handle(c, i)) super.onReceive(c, i); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle o) { Widgets.render(c, "streak"); }
}
