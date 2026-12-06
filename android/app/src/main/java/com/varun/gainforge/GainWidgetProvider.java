package com.varun.gainforge;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Home-screen widget: calories, protein, water glasses, the next item of the day pack, and a +1 water button. */
public class GainWidgetProvider extends AppWidgetProvider {

    static final String ADD_WATER = "com.varun.gainforge.ADD_WATER";

    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        if (ADD_WATER.equals(intent.getAction())) {
            SharedPreferences sp = ctx.getSharedPreferences(GainWidgetPlugin.PREFS, Context.MODE_PRIVATE);
            String t = today();
            SharedPreferences.Editor e = sp.edit();
            if (!t.equals(sp.getString("date", ""))) { e.putInt("water", 0).putInt("kcal", 0).putInt("p", 0).putString("date", t).putString("next", "Open GainForge for today's pack"); }
            if (!t.equals(sp.getString("pendingDate", ""))) e.putInt("pending", 0);
            int w = (t.equals(sp.getString("date", "")) ? sp.getInt("water", 0) : 0) + 1;
            int pend = (t.equals(sp.getString("pendingDate", "")) ? sp.getInt("pending", 0) : 0) + 1;
            e.putInt("water", w).putInt("pending", pend).putString("pendingDate", t).apply();
            refreshAll(ctx);
        }
    }

    static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, GainWidgetProvider.class));
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }

    static RemoteViews views(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(GainWidgetPlugin.PREFS, Context.MODE_PRIVATE);
        boolean fresh = today().equals(sp.getString("date", ""));
        int kcal = fresh ? sp.getInt("kcal", 0) : 0, kcalT = Math.max(1, sp.getInt("kcalT", 2800));
        int p = fresh ? sp.getInt("p", 0) : 0, pT = Math.max(1, sp.getInt("pT", 120));
        int water = fresh ? sp.getInt("water", 0) : 0, glasses = Math.max(1, sp.getInt("glasses", 12));
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.gf_widget);
        v.setTextViewText(R.id.gfw_level, sp.getString("level", "Lv 1"));
        v.setTextViewText(R.id.gfw_kcal, kcal + " / " + kcalT + " kcal");
        v.setProgressBar(R.id.gfw_kbar, 100, Math.min(100, kcal * 100 / kcalT), false);
        v.setTextViewText(R.id.gfw_protein, "Protein " + p + " / " + pT + " g");
        v.setTextViewText(R.id.gfw_water, "💧 " + water + " / " + glasses);
        v.setTextViewText(R.id.gfw_next, fresh ? sp.getString("next", "") : "Open GainForge for today's pack");

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.gfw_root, PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

        Intent add = new Intent(ctx, GainWidgetProvider.class).setAction(ADD_WATER);
        v.setOnClickPendingIntent(R.id.gfw_add, PendingIntent.getBroadcast(ctx, 1, add, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }
}
