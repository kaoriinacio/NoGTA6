package com.henrick.nogta6;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/** Mesma lógica do explain() da extensão: forte (uma ocorrência), fraca (só com contexto GTA/Rockstar), paranoico. */
final class Filter {
  private static final Pattern RAW_HASH = Pattern.compile("#(?:gta|grandtheftauto)(?!\\w)", Pattern.CASE_INSENSITIVE);
  private static final Pattern MARKS = Pattern.compile("[\\u0300-\\u036f]");
  private static final Pattern APOS = Pattern.compile("['’`´]");
  private static final Pattern SEPS = Pattern.compile("[_\\-.·–—/:|+&=?#]+");
  private static final Pattern SPACES = Pattern.compile("\\s+");
  private static final int F = Pattern.CASE_INSENSITIVE;

  private final Pattern strong;
  private final List<String> strongLabels = new ArrayList<>();
  private final List<Pattern> strongEach = new ArrayList<>();
  private final Pattern weak;
  private final Pattern ctx;
  private final boolean paranoid;
  private final boolean rawHash;

  static String norm(String s) {
    String t = Normalizer.normalize(s.toLowerCase(), Normalizer.Form.NFD);
    t = MARKS.matcher(t).replaceAll("");
    t = APOS.matcher(t).replaceAll("");
    t = SEPS.matcher(t).replaceAll(" ");
    return SPACES.matcher(t).replaceAll(" ");
  }

  /** Texto simples vira regex (sem acento, espaço flexível); "/regex/" é usado como está. */
  static String toSrc(String entry) {
    String e = entry == null ? "" : entry.trim();
    if (e.isEmpty()) return null;
    if (e.length() > 2 && e.charAt(0) == '/' && e.charAt(e.length() - 1) == '/') {
      String src = e.substring(1, e.length() - 1);
      try { Pattern.compile(src, F); return src; } catch (Exception x) { return null; }
    }
    String t = norm(e).trim();
    if (t.isEmpty()) return null;
    return "\\b" + t.replaceAll("[.*+?^${}()|\\[\\]\\\\]", "\\\\$0").replace(" ", " ?") + "\\b";
  }

  Filter(boolean hideGta5, boolean paranoid, List<String> extraStrong) {
    this.paranoid = paranoid;
    this.rawHash = true;
    List<String> srcs = new ArrayList<>();
    for (String[] e : Words.STRONG) {
      if (!hideGta5 && e[0].equals("gta5")) continue;
      srcs.add(e[2]);
      strongLabels.add(e[1]);
      strongEach.add(Pattern.compile(e[2], F));
    }
    if (extraStrong != null) {
      for (String w : extraStrong) {
        String src = toSrc(w);
        if (src == null) continue;
        srcs.add(src);
        strongLabels.add(w.trim());
        strongEach.add(Pattern.compile(src, F));
      }
    }
    strong = Pattern.compile(srcs.isEmpty() ? "(?!)" : join(srcs), F);

    List<String> ws = new ArrayList<>();
    for (String[] e : Words.WEAK) {
      if (!hideGta5 && e[0].equals("gta5")) continue;
      ws.add(e[2]);
    }
    weak = Pattern.compile(ws.isEmpty() ? "(?!)" : "\\b(?:" + join(ws) + ")\\b", F);
    ctx = Pattern.compile("\\b(?:" + join(java.util.Arrays.asList(Words.CONTEXT)) + ")", F);
  }

  private static String join(List<String> l) {
    StringBuilder b = new StringBuilder();
    for (String s : l) { if (b.length() > 0) b.append('|'); b.append(s); }
    return b.toString();
  }

  /** Motivo do bloqueio (rótulo da palavra) ou null. context = texto em volta (pode ser null). */
  String explain(String text, String context) {
    if (text == null || text.length() < 3) return null;
    String raw = text.length() > 20000 ? text.substring(0, 20000) : text;
    String t = norm(raw);
    if (strong.matcher(t).find()) {
      for (int i = 0; i < strongEach.size(); i++) {
        if (strongEach.get(i).matcher(t).find()) return strongLabels.get(i);
      }
      return "forte";
    }
    if (rawHash && RAW_HASH.matcher(raw).find()) return "#gta";
    if (paranoid && ctx.matcher(t).find()) return "gta/rockstar";
    java.util.regex.Matcher w = weak.matcher(t);
    if (!w.find()) return null;
    String c = context == null ? t : norm(context.length() > 6000 ? context.substring(0, 6000) : context);
    if (ctx.matcher(c).find()) return w.group() + " + gta";
    return null;
  }
}
