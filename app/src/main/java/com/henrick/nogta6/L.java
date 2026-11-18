package com.henrick.nogta6;

import java.util.Locale;

/** Textos em português e inglês (segue o idioma do celular). */
final class L {
  private L() {}
  static final boolean PT = "pt".equals(Locale.getDefault().getLanguage());
  static String t(String pt, String en) { return PT ? pt : en; }
}
