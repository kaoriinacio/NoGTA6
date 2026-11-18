package com.henrick.nogta6;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

public class MainActivity extends Activity {
  private Cfg cfg;
  private TextView status, counter, testResult;
  private EditText testInput;

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    cfg = new Cfg(this);
    int pad = (int) (16 * getResources().getDisplayMetrics().density);

    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(pad, pad, pad, pad * 2);

    TextView title = new TextView(this);
    title.setText("NoGTA6 Mobile");
    title.setTextSize(24);
    root.addView(title);

    status = new TextView(this);
    status.setPadding(0, pad / 2, 0, pad / 2);
    root.addView(status);

    Button open = new Button(this);
    open.setText(L.t("Abrir configurações de acessibilidade", "Open accessibility settings"));
    open.setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
    root.addView(open);

    TextView help = new TextView(this);
    help.setText(L.t(
        "Ative \"NoGTA6\" em Apps instalados/Serviços. Se estiver cinza (Android 13+): Configurações > Apps > NoGTA6 > ⋮ > Permitir configurações restritas.",
        "Turn on \"NoGTA6\" under Installed apps/Services. If it is greyed out (Android 13+): Settings > Apps > NoGTA6 > ⋮ > Allow restricted settings."));
    help.setTextSize(12);
    help.setPadding(0, pad / 2, 0, pad);
    root.addView(help);

    root.addView(sw(L.t("Ligado", "On"), "enabled", true));
    root.addView(sw(L.t("Esconder também GTA V / GTA Online", "Also hide GTA V / GTA Online"), "gta5", true));
    root.addView(sw(L.t("Modo paranoico (qualquer GTA ou Rockstar)", "Paranoid mode (any GTA or Rockstar)"), "paranoid", false));

    TextView act = new TextView(this);
    act.setText(L.t("\nO que fazer quando achar spoiler", "\nWhat to do when a spoiler shows up"));
    root.addView(act);
    RadioGroup rg = new RadioGroup(this);
    String[][] opts = {
        {"swipe", L.t("Cobrir e pular (desliza pro próximo vídeo/post)", "Cover and skip (swipes to the next video/post)")},
        {"back", L.t("Cobrir e voltar", "Cover and go back")},
        {"cover", L.t("Só cobrir a tela", "Only cover the screen")}};
    for (String[] o : opts) {
      RadioButton rb = new RadioButton(this);
      rb.setText(o[1]);
      rb.setTag(o[0]);
      rb.setChecked(o[0].equals(cfg.action()));
      rg.addView(rb);
    }
    rg.setOnCheckedChangeListener((g, id) -> {
      View v = g.findViewById(id);
      if (v != null) cfg.p.edit().putString("action", String.valueOf(v.getTag())).apply();
    });
    root.addView(rg);

    root.addView(label(L.t("\nSuas palavras (uma por linha ou separadas por vírgula)", "\nYour words (one per line or comma-separated)")));
    root.addView(edit("extraStrong", cfg.extraStrong(), 3));

    root.addView(label(L.t("\nApps ignorados (nome do pacote, separados por vírgula)", "\nIgnored apps (package names, comma-separated)")));
    root.addView(edit("ignored", cfg.ignored(), 4));

    root.addView(label(L.t("\nTestar um texto", "\nTest a text")));
    testInput = new EditText(this);
    testInput.setHint(L.t("Ex.: Novo trailer do GTA 6 vazou", "E.g. New GTA 6 trailer leaked"));
    testInput.addTextChangedListener(new TextWatcher() {
      public void beforeTextChanged(CharSequence s, int a, int b2, int c) {}
      public void onTextChanged(CharSequence s, int a, int b2, int c) {}
      public void afterTextChanged(Editable s) { runTest(); }
    });
    root.addView(testInput);
    testResult = new TextView(this);
    root.addView(testResult);

    counter = new TextView(this);
    counter.setPadding(0, pad, 0, 0);
    root.addView(counter);

    ScrollView sv = new ScrollView(this);
    sv.addView(root);
    setContentView(sv);
  }

  @Override
  protected void onResume() {
    super.onResume();
    boolean on = serviceOn();
    status.setText(on
        ? L.t("✅ Serviço de acessibilidade ativo.", "✅ Accessibility service is on.")
        : L.t("⚠️ O serviço ainda não está ativo. Toque no botão abaixo e ligue o NoGTA6.", "⚠️ The service is not on yet. Tap the button below and turn NoGTA6 on."));
    counter.setText(L.t("Já escondidos: ", "Hidden so far: ") + cfg.blocked());
    runTest();
  }

  private boolean serviceOn() {
    String s = Settings.Secure.getString(getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
    if (s == null) return false;
    String me = new ComponentName(this, NoGtaService.class).flattenToString();
    String short1 = getPackageName() + "/" + NoGtaService.class.getName();
    return s.contains(me) || s.contains(short1) || s.contains(getPackageName());
  }

  private View sw(String text, String key, boolean def) {
    Switch s = new Switch(this);
    s.setText(text);
    s.setChecked(cfg.p.getBoolean(key, def));
    s.setPadding(0, 12, 0, 12);
    s.setOnCheckedChangeListener((CompoundButton v, boolean on) -> { cfg.p.edit().putBoolean(key, on).apply(); runTest(); });
    return s;
  }

  private TextView label(String t) {
    TextView v = new TextView(this);
    v.setText(t);
    return v;
  }

  private EditText edit(String key, String value, int lines) {
    EditText e = new EditText(this);
    e.setText(value);
    e.setMinLines(lines);
    e.setGravity(Gravity.TOP | Gravity.START);
    e.addTextChangedListener(new TextWatcher() {
      public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
      public void onTextChanged(CharSequence s, int a, int b, int c) {}
      public void afterTextChanged(Editable s) { cfg.p.edit().putString(key, s.toString()).apply(); runTest(); }
    });
    return e;
  }

  private void runTest() {
    if (testInput == null || testResult == null) return;
    String t = testInput.getText().toString();
    if (t.trim().isEmpty()) { testResult.setText(""); return; }
    String why = cfg.filter().explain(t, null);
    testResult.setText(why != null
        ? L.t("🚫 Seria escondido. Motivo: ", "🚫 Would be hidden. Reason: ") + why
        : L.t("✅ Passaria.", "✅ Would pass."));
  }
}
