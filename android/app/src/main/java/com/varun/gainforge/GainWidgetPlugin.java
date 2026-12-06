package com.varun.gainforge;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.AlarmClock;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;

/** Bridge for the home-screen widget (today's numbers, +1 water) and for setting real Clock-app alarms. */
@CapacitorPlugin(name = "GainWidget")
public class GainWidgetPlugin extends Plugin {

    static final String PREFS = "gf_widget";

    @PluginMethod
    public void update(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences.Editor e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit();
        e.putInt("kcal", call.getInt("kcal", 0));
        e.putInt("kcalT", call.getInt("kcalT", 1));
        e.putInt("p", call.getInt("p", 0));
        e.putInt("pT", call.getInt("pT", 1));
        e.putInt("water", call.getInt("water", 0));
        e.putInt("glasses", call.getInt("glasses", 12));
        e.putString("next", call.getString("next", ""));
        e.putString("level", call.getString("level", ""));
        e.putString("date", call.getString("date", ""));
        e.apply();
        GainWidgetProvider.refreshAll(ctx);
        call.resolve();
    }

    /** Glasses added from the widget since the app last looked. */
    @PluginMethod
    public void consume(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSObject r = new JSObject();
        r.put("water", sp.getInt("pending", 0));
        r.put("date", sp.getString("pendingDate", ""));
        sp.edit().putInt("pending", 0).apply();
        call.resolve(r);
    }

    /** Android has no public API to delete another app's alarms, so we open the Clock alarm list for the user. */
    @PluginMethod
    public void showAlarms(PluginCall call) {
        Intent i = new Intent(AlarmClock.ACTION_SHOW_ALARMS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { getContext().startActivity(i); call.resolve(); }
        catch (Exception ex) { call.reject("No clock app: " + ex.getMessage()); }
    }

    @PluginMethod
    public void setAlarm(PluginCall call) {
        Intent i = new Intent(AlarmClock.ACTION_SET_ALARM);
        i.putExtra(AlarmClock.EXTRA_HOUR, call.getInt("hour", 7));
        i.putExtra(AlarmClock.EXTRA_MINUTES, call.getInt("minutes", 0));
        i.putExtra(AlarmClock.EXTRA_MESSAGE, call.getString("message", "GainForge"));
        i.putExtra(AlarmClock.EXTRA_SKIP_UI, true);
        i.putExtra(AlarmClock.EXTRA_VIBRATE, true);
        JSArray days = call.getArray("days");
        if (days != null && days.length() > 0) {
            ArrayList<Integer> d = new ArrayList<>();
            try { for (int k = 0; k < days.length(); k++) d.add(days.getInt(k)); } catch (Exception ignored) { }
            i.putExtra(AlarmClock.EXTRA_DAYS, d);
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception ex) {
            call.reject("No clock app accepted the alarm: " + ex.getMessage());
        }
    }
}
