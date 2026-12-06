package com.varun.gainforge;

import android.app.Activity;
import android.app.KeyguardManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Full-screen ring screen shown over the lock screen: time, what the alarm is for, Snooze and Dismiss. */
public class AlarmActivity extends Activity {
    private int id;
    private String title, body;

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(0xFF0A0B0D);
        getWindow().setNavigationBarColor(0xFF0A0B0D);

        id = getIntent().getIntExtra("id", 0);
        title = getIntent().getStringExtra("title");
        body = getIntent().getStringExtra("body");
        float dp = getResources().getDisplayMetrics().density;

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setPadding((int) (28 * dp), (int) (96 * dp), (int) (28 * dp), (int) (48 * dp));
        GradientDrawable bg = new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { 0xFF1B2410, 0xFF0A0B0D, 0xFF0A0B0D });
        root.setBackground(bg);

        TextView brand = text("GAINFORGE", 12, 0xFF9BCB21, true); brand.setLetterSpacing(.25f);
        TextView clock = text(new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date()), 76, Color.WHITE, true);
        clock.setPadding(0, (int) (16 * dp), 0, 0);
        TextView t = text(title == null ? "GainForge" : title, 24, Color.WHITE, true);
        t.setPadding(0, (int) (24 * dp), 0, (int) (8 * dp));
        TextView b = text(body == null ? "" : body, 15, 0xFFC3C7CE, false);
        b.setLineSpacing(0, 1.25f);

        LinearLayout spacer = new LinearLayout(this);
        int snoozeMin = GainAlarms.prefs(this).getInt("snooze", 10);
        Button dismiss = button("Dismiss", 0xFFC6F432, 0xFF0C1003, dp);
        Button snooze = button("Snooze " + snoozeMin + " min", 0xFF1A1D22, Color.WHITE, dp);

        root.addView(brand); root.addView(clock); root.addView(t); root.addView(b);
        root.addView(spacer, new LinearLayout.LayoutParams(1, 0, 1f));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (int) (58 * dp));
        lp.topMargin = (int) (12 * dp);
        root.addView(snooze, lp); root.addView(dismiss, lp);
        setContentView(root);

        dismiss.setOnClickListener(v -> { GainAlarms.stop(this, id); finish(); });
        snooze.setOnClickListener(v -> { GainAlarms.snooze(this, id, title, body); finish(); });
    }

    private TextView text(String s, int sp, int color, boolean bold) {
        TextView v = new TextView(this);
        v.setText(s); v.setTextSize(sp); v.setTextColor(color); v.setGravity(Gravity.CENTER);
        if (bold) v.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        return v;
    }

    private Button button(String s, int bg, int fg, float dp) {
        Button b = new Button(this);
        b.setText(s); b.setTextColor(fg); b.setTextSize(16); b.setAllCaps(false);
        b.setTypeface(Typeface.create("sans-serif-medium", Typeface.BOLD));
        GradientDrawable d = new GradientDrawable(); d.setColor(bg); d.setCornerRadius(18 * dp);
        b.setBackground(d); b.setStateListAnimator(null);
        return b;
    }

    @Override
    public void onBackPressed() { /* use Snooze or Dismiss */ }
}
