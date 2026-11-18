package com.henrick.nogta6;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.ArrayList;
import java.util.List;

/** Configurações do app (SharedPreferences). */
final class Cfg {
  static final String FILE = "nogta";
  static final String DEFAULT_IGNORED =
      "com.android.systemui,com.android.settings,com.android.launcher3,com.google.android.apps.nexuslauncher," +
      "com.sec.android.app.launcher,com.miui.home,com.google.android.inputmethod.latin,com.samsung.android.honeyboard," +
      "com.android.inputmethod.latin,com.google.android.permissioncontroller,com.android.packageinstaller";

  final SharedPreferences p;
  Cfg(Context c) { p = c.getSharedPreferences(FILE, Context.MODE_PRIVATE); }

  boolean enabled() { return p.getBoolean("enabled", true); }
  boolean hideGta5() { return p.getBoolean("gta5", true); }
  boolean paranoid() { return p.getBoolean("paranoid", false); }
  /** swipe = pula o vídeo/post, back = volta, cover = só cobre */
  String action() { return p.getString("action", "swipe"); }
  String extraStrong() { return p.getString("extraStrong", ""); }
  String ignored() { return p.getString("ignored", DEFAULT_IGNORED); }
  long blocked() { return p.getLong("blocked", 0); }
  void addBlocked() { p.edit().putLong("blocked", blocked() + 1).apply(); }

  static List<String> split(String s) {
    List<String> out = new ArrayList<>();
    for (String x : s.split("[\\n,;]+")) { String v = x.trim(); if (!v.isEmpty()) out.add(v); }
    return out;
  }

  Filter filter() { return new Filter(hideGta5(), paranoid(), split(extraStrong())); }
  /** muda quando alguma opção que afeta o filtro muda */
  String filterKey() { return hideGta5() + "|" + paranoid() + "|" + extraStrong(); }
}
