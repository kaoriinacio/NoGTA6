package com.henrick.nogta6;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Lê o texto visível na tela de qualquer app; se citar GTA 6, cobre a tela e pula o vídeo/post. */
public class NoGtaService extends AccessibilityService {
  private final Handler h = new Handler(Looper.getMainLooper());
  private boolean scanPosted = false;
  private View overlay;
  private WindowManager wm;
  private Filter filter;
  private String filterKey = "";
  private int attempts = 0;
  private long lastAction = 0;
  private Cfg cfg;

  @Override
  protected void onServiceConnected() {
    super.onServiceConnected();
    wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    cfg = new Cfg(this);
  }

  @Override
  public void onAccessibilityEvent(AccessibilityEvent e) {
    if (e == null) return;
    schedule(180);
  }

  @Override
  public void onInterrupt() { hideOverlay(); }

  @Override
  public void onDestroy() {
    hideOverlay();
    super.onDestroy();
  }

  private void schedule(long delay) {
    if (scanPosted) return;
    scanPosted = true;
    h.postDelayed(() -> { scanPosted = false; scan(); }, delay);
  }

  private void scan() {
    try {
      if (cfg == null) cfg = new Cfg(this);
      if (!cfg.enabled()) { hideOverlay(); return; }
      AccessibilityNodeInfo root = getRootInActiveWindow();
      if (root == null) return;
      String pkg = String.valueOf(root.getPackageName());
      if (pkg.equals(getPackageName()) || isIgnored(pkg)) { hideOverlay(); return; }

      String key = cfg.filterKey();
      if (filter == null || !key.equals(filterKey)) { filter = cfg.filter(); filterKey = key; }

      List<String> pieces = new ArrayList<>();
      collect(root, pieces, new int[]{0}, 0);
      StringBuilder all = new StringBuilder();
      for (String s : pieces) { if (all.length() < 6000) all.append(s).append(" \n "); }
      String context = all.toString();

      String why = null;
      for (String s : pieces) {
        why = filter.explain(s, context);
        if (why != null) break;
      }

      if (why != null) {
        boolean fresh = overlay == null;
        showOverlay(why);
        if (fresh) cfg.addBlocked();
        long now = SystemClock.uptimeMillis();
        if (now - lastAction > 1100) {
          lastAction = now;
          attempts++;
          act();
        }
        schedule(500);   // continua olhando até a tela ficar limpa
      } else {
        attempts = 0;
        hideOverlay();
      }
    } catch (Throwable t) {
      // nunca derruba o serviço por causa de uma tela estranha
    }
  }

  private boolean isIgnored(String pkg) {
    Set<String> set = new HashSet<>(Cfg.split(cfg.ignored()));
    return set.contains(pkg);
  }

  /** Junta o texto e a descrição de tudo que está visível na tela. */
  private void collect(AccessibilityNodeInfo n, List<String> out, int[] count, int depth) {
    if (n == null || depth > 40 || count[0] > 800) return;
    count[0]++;
    if (n.isVisibleToUser()) {
      CharSequence t = n.getText();
      CharSequence d = n.getContentDescription();
      if (t != null && t.length() > 0) out.add(t.toString());
      if (d != null && d.length() > 0 && (t == null || !d.toString().contentEquals(t))) out.add(d.toString());
    }
    for (int i = 0; i < n.getChildCount(); i++) {
      collect(n.getChild(i), out, count, depth + 1);
    }
  }

  private void act() {
    String a = cfg.action();
    if ("cover".equals(a)) return;
    if ("back".equals(a) || attempts >= 6) {
      performGlobalAction(GLOBAL_ACTION_BACK);
      attempts = 0;
      return;
    }
    swipeUp();
  }

  private void swipeUp() {
    DisplayMetrics dm = getResources().getDisplayMetrics();
    Path path = new Path();
    float x = dm.widthPixels / 2f;
    path.moveTo(x, dm.heightPixels * 0.75f);
    path.lineTo(x, dm.heightPixels * 0.25f);
    GestureDescription.Builder b = new GestureDescription.Builder();
    b.addStroke(new GestureDescription.StrokeDescription(path, 0, 220));
    dispatchGesture(b.build(), null, null);
  }

  private void showOverlay(String why) {
    if (overlay != null || wm == null) return;
    TextView tv = new TextView(this);
    tv.setText(L.t("🚫 Escondido pelo anti-spoiler", "🚫 Hidden by the spoiler blocker"));
    tv.setGravity(Gravity.CENTER);
    tv.setTextColor(0xFFEEEEEE);
    tv.setTextSize(18);
    tv.setBackgroundColor(0xFF111111);
    WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
            | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
        PixelFormat.OPAQUE);
    try {
      wm.addView(tv, lp);
      overlay = tv;
    } catch (Throwable t) {
      overlay = null;
    }
  }

  private void hideOverlay() {
    if (overlay == null || wm == null) return;
    try { wm.removeView(overlay); } catch (Throwable t) { /* já removido */ }
    overlay = null;
  }
}
