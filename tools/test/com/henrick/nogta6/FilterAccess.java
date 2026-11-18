package com.henrick.nogta6;
import java.util.List;
public class FilterAccess {
  public static Object make(boolean g5, boolean para, List<String> extra) { return new Filter(g5, para, extra); }
  public static String run(Object f, String t) { String r = ((Filter) f).explain(t, null); return r == null ? "" : r; }
}
