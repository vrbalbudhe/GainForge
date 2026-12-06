package com.varun.gainforge;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * GainForge's own alarms. The app owns them, so it can cancel and re-set them whenever the weekly
 * schedule changes (no duplicates in the Clock app, no user action needed). They ring on the alarm
 * stream, show a full-screen ring screen and survive reboots (see AlarmReceiver).
 */
public final class GainAlarms {
    static final String PREFS = "gf_alarms";
    static final String CHANNEL = "gf_alarm_ring_v1";
    static final String ACTION_FIRE = "com.varun.gainforge.ALARM_FIRE";
    static final String ACTION_SNOOZE = "com.varun.gainforge.ALARM_SNOOZE";
    static final String ACTION_DISMISS = "com.varun.gainforge.ALARM_DISMISS";
    static final int NOTIF_BASE = 40000;
    static final int SNOOZE_ID = 9990;

    private GainAlarms() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** Replace every stored alarm with `list` ([{id, at, title, body}]) and schedule the future ones. */
    static int replaceAll(Context c, JSONArray list, int snoozeMin) {
        SharedPreferences sp = prefs(c);
        try {
            JSONArray old = new JSONArray(sp.getString("list", "[]"));
            for (int i = 0; i < old.length(); i++) cancel(c, old.getJSONObject(i).getInt("id"));
        } catch (Exception ignored) { }
        sp.edit().putString("list", list.toString()).putInt("snooze", snoozeMin).apply();
        return scheduleStored(c);
    }

    /** (Re)arm every stored alarm that is still in the future. Called after boot / app update / clock change. */
    static int scheduleStored(Context c) {
        int n = 0;
        long now = System.currentTimeMillis();
        try {
            JSONArray list = new JSONArray(prefs(c).getString("list", "[]"));
            for (int i = 0; i < list.length(); i++) {
                JSONObject a = list.getJSONObject(i);
                long at = a.getLong("at");
                if (at <= now) continue;
                schedule(c, a.getInt("id"), at, a.optString("title", "GainForge"), a.optString("body", ""));
                n++;
            }
        } catch (Exception ignored) { }
        return n;
    }

    static PendingIntent firePI(Context c, int id, String title, String body, int flags) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_FIRE)
            .putExtra("id", id).putExtra("title", title).putExtra("body", body);
        return PendingIntent.getBroadcast(c, id, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    static boolean canExact(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
    }

    static void schedule(Context c, int id, long at, String title, String body) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent fire = firePI(c, id, title, body, PendingIntent.FLAG_UPDATE_CURRENT);
        if (canExact(c)) {
            PendingIntent show = PendingIntent.getActivity(c, id, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), fire); // exact, shows the alarm icon in the status bar
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire);
        }
    }

    static void cancel(Context c, int id) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = firePI(c, id, "", "", PendingIntent.FLAG_NO_CREATE);
        if (pi != null) { am.cancel(pi); pi.cancel(); }
    }

    static void ensureChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "GainForge alarms", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Wake-up, workout and bedtime alarms from your weekly schedule");
        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        ch.setSound(sound, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[] { 0, 600, 400, 600, 400, 600 });
        ch.setBypassDnd(true);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    /** Show the ringing alarm: loud, looping, full-screen; Snooze and Dismiss actions. */
    static void ring(Context c, int id, String title, String body) {
        ensureChannel(c);
        int nid = NOTIF_BASE + id;
        Intent full = new Intent(c, AlarmActivity.class).putExtra("id", id).putExtra("title", title).putExtra("body", body)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION);
        PendingIntent fullPI = PendingIntent.getActivity(c, nid, full, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent snooze = PendingIntent.getBroadcast(c, nid, new Intent(c, AlarmReceiver.class).setAction(ACTION_SNOOZE)
            .putExtra("id", id).putExtra("title", title).putExtra("body", body), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent dismiss = PendingIntent.getBroadcast(c, nid + 1, new Intent(c, AlarmReceiver.class).setAction(ACTION_DISMISS)
            .putExtra("id", id), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        int snoozeMin = prefs(c).getInt("snooze", 10);

        Notification.Builder b = new Notification.Builder(c, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setColor(0xFF9BCB21)
            .setTimeoutAfter(5 * 60 * 1000L)
            .setFullScreenIntent(fullPI, true)
            .setContentIntent(fullPI)
            .addAction(new Notification.Action.Builder(null, "Snooze " + snoozeMin + " min", snooze).build())
            .addAction(new Notification.Action.Builder(null, "Dismiss", dismiss).build());
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        c.getSystemService(NotificationManager.class).notify(nid, n);
    }

    static void stop(Context c, int id) {
        c.getSystemService(NotificationManager.class).cancel(NOTIF_BASE + id);
    }

    static void snooze(Context c, int id, String title, String body) {
        stop(c, id);
        long at = System.currentTimeMillis() + prefs(c).getInt("snooze", 10) * 60_000L;
        schedule(c, SNOOZE_ID, at, title, body);
    }
}
