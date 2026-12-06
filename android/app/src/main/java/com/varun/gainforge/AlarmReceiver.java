package com.varun.gainforge;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Fires, snoozes and dismisses GainForge alarms; re-arms them after a reboot, app update or clock change. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a == null) return;
        int id = i.getIntExtra("id", 0);
        String title = i.getStringExtra("title"), body = i.getStringExtra("body");
        switch (a) {
            case GainAlarms.ACTION_FIRE: GainAlarms.ring(c, id, title == null ? "GainForge" : title, body == null ? "" : body); break;
            case GainAlarms.ACTION_SNOOZE: GainAlarms.snooze(c, id, title, body); break;
            case GainAlarms.ACTION_DISMISS: GainAlarms.stop(c, id); break;
            default: GainAlarms.scheduleStored(c); // BOOT_COMPLETED, MY_PACKAGE_REPLACED, TIME_SET, TIMEZONE_CHANGED
        }
    }
}
