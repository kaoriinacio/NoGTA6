import com.henrick.nogta6.*;
import java.nio.file.*;
import java.util.*;

public class DiffTest {
  public static void main(String[] a) throws Exception {
    Map<String, Object> cache = new HashMap<>();
    int bad = 0, n = 0;
    for (String line : Files.readAllLines(Paths.get(a[0]))) {
      String[] p = line.split("\t", -1);
      if (p.length < 3) continue;
      Object f = cache.get(p[0]);
      if (f == null) {
        boolean para = p[0].equals("paranoid"), g5 = !p[0].equals("no5");
        List<String> extra = p[0].equals("extra") ? Arrays.asList("video", "gta 7 rumor") : null;
        f = FilterAccess.make(g5, para, extra);
        cache.put(p[0], f);
      }
      String got = FilterAccess.run(f, p[1]);
      n++;
      if (!got.equals(p[2])) { bad++; System.out.println("DIFF [" + p[0] + "] " + p[1] + " | js=" + p[2] + " java=" + got); }
    }
    System.out.println(bad == 0 ? "OK " + n + " casos iguais" : bad + " diferencas de " + n);
    System.exit(bad == 0 ? 0 : 1);
  }
}
