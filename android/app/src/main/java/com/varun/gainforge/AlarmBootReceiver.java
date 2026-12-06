package com.varun.gainforge;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** System broadcasts only (boot, app update, clock/time-zone change, exact-alarm permission): re-arm stored alarms. */
public class AlarmBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        GainAlarms.scheduleStored(c);
    }
}
