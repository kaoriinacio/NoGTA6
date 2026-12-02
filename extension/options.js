(() => {
  const N = self.NOGTA;
  const I = self.NOGTA_I18N;
  const t = I.t;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  let S = N.normalizeSettings(null);
  let saveTimer = null;
  let lastJson = '';
  const tagInputs = [];
  let strongInput = null;

  // ---------- salvar ----------
  function setSaved(txt) {
    const box = $('#saved');
    box.textContent = txt;
    if (txt === I.t('saved')) setTimeout(() => { if (box.textContent === I.t('saved')) box.textContent = ''; }, 1800);
  }
  function commit() {
    setSaved(I.t('saving'));
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 250);
  }
  async function persist() {
    lastJson = JSON.stringify(S);
    await chrome.storage.local.set({ settings: S });
    setSaved(t('saved'));
    renderStatus();
  }

  // ---------- status ----------
  function renderStatus() {
    const pill = $('#status');
    const now = Date.now();
    let cls = 'ok', txt = t('status.active');
    if (!S.enabled) { cls = 'off'; txt = t('status.off'); }
    else if (S.pauseUntil > now) { cls = 'warn'; txt = t('status.pausedUntil', { t: I.fmtTime(S.pauseUntil) }); }
    else if (!N.isActive(S)) { cls = 'off'; txt = t('status.expired', { d: I.fmtDate(S.expireAt) }); }
    pill.className = 'pill ' + cls;
    pill.textContent = txt;
  }

  // ---------- aba Geral ----------
  function renderGeral() {
    $('#sw-enabled').checked = S.enabled;
    $('#sw-gta5').checked = S.groups.gta5;
    $('#expire').value = S.expireAt;
    $$('input[name=mode]').forEach(r => { r.checked = r.value === S.mode; });
    $$('input[name=commentsMode]').forEach(r => { r.checked = r.value === S.commentsMode; });
    const paused = S.pauseUntil > Date.now();
    $('#p-resume').hidden = !paused;
    $('#p-1h').hidden = paused;
    $('#p-24h').hidden = paused;
    $('#pause-info').textContent = paused
      ? t('pause.info', { t: I.fmtTime(S.pauseUntil) })
      : t('pause.sub');
  }

  function wireGeral() {
    $('#sw-enabled').addEventListener('change', e => { S.enabled = e.target.checked; commit(); renderStatus(); });
    $('#sw-gta5').addEventListener('change', e => { S.groups.gta5 = e.target.checked; commit(); renderGroups(); runTest(); });
    $('#p-1h').addEventListener('click', () => { S.pauseUntil = Date.now() + 3600e3; commit(); renderGeral(); renderStatus(); });
    $('#p-24h').addEventListener('click', () => { S.pauseUntil = Date.now() + 24 * 3600e3; commit(); renderGeral(); renderStatus(); });
    $('#p-resume').addEventListener('click', () => { S.pauseUntil = 0; commit(); renderGeral(); renderStatus(); });
    $('#expire').addEventListener('change', e => { S.expireAt = e.target.value || ''; commit(); renderStatus(); });
    $('#expire-clear').addEventListener('click', () => { S.expireAt = ''; $('#expire').value = ''; commit(); renderStatus(); });
    $$('input[name=mode]').forEach(r => r.addEventListener('change', () => { if (r.checked) { S.mode = r.value; commit(); runTest(); } }));
    $$('input[name=commentsMode]').forEach(r => r.addEventListener('change', () => { if (r.checked) { S.commentsMode = r.value; commit(); } }));
  }

  // ---------- aba Palavras: grupos padrão ----------
  function renderGroups() {
    const host = $('#groups');
    host.textContent = '';
    const off = new Set(S.disabledDefaults);
    for (const g of N.GROUPS) {
      const card = el('div', 'card');
      const head = el('div', 'group-head');
      const sw = el('label', 'switch');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = S.groups[g.id];
      cb.setAttribute('aria-label', t('g.' + g.id + '.t'));
      sw.append(cb, el('span', 'track'));
      cb.addEventListener('change', () => { S.groups[g.id] = cb.checked; commit(); renderGroups(); renderGeral(); runTest(); });
      head.append(sw, el('h2', '', t('g.' + g.id + '.t')), el('span', 'badge ' + g.kind, g.kind === 'strong' ? t('badge.strong') : t('badge.weak')));
      card.append(head, el('span', 'hint', t('g.' + g.id + '.d')));

      const chips = el('div', 'chips');
      chips.style.marginTop = '10px';
      const seen = new Set();
      for (const e of N.CATALOG[g.kind]) {
        if (e.group !== g.id || seen.has(e.label)) continue;
        seen.add(e.label);
        const chip = el('button', 'chip', I.labelOf(e.label));
        chip.type = 'button';
        const disabled = off.has(e.label) || !S.groups[g.id];
        if (disabled) chip.classList.add('off');
        chip.title = off.has(e.label) ? t('chip.off') : t('chip.on');
        chip.addEventListener('click', () => {
          const i = S.disabledDefaults.indexOf(e.label);
          if (i >= 0) S.disabledDefaults.splice(i, 1); else S.disabledDefaults.push(e.label);
          commit(); renderGroups(); runTest();
        });
        chips.append(chip);
      }
      card.append(chips);
      host.append(card);
    }
    const ctx = $('#ctx-default');
    ctx.textContent = '';
    for (const [label] of N.CATALOG.context) ctx.append(el('span', 'chip', I.labelOf(label)));
  }

  // ---------- campo de tags ----------
  function tagInput(root, key, { ph, clean = v => v.trim(), validate, warn }) {
    root.classList.add('taginput');
    const input = el('input');
    input.type = 'text';
    input.id = 'in-' + key;
    input.placeholder = t(ph);
    input.dataset.i18nPh = ph;
    input.autocomplete = 'off';
    input.spellcheck = false;

    function render() {
      $$('.chip', root).forEach(c => c.remove());
      for (const v of S[key]) {
        const chip = el('span', 'chip');
        chip.append(document.createTextNode(v));
        if (validate && !validate(v)) { chip.classList.add('bad'); chip.title = t('tag.invalid'); }
        const x = el('button', 'x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', t('tag.remove', { v }));
        x.addEventListener('click', () => { S[key] = S[key].filter(i => i !== v); render(); commit(); runTest(); });
        chip.append(x);
        root.insertBefore(chip, input);
      }
    }
    function add(text) {
      const parts = /^\s*\/.+\/\s*$/.test(text) ? [text] : text.split(/[\n,;]+/);
      let changed = false;
      for (const p of parts) {
        const v = clean(p);
        if (v && !S[key].includes(v)) {
          const w = warn && warn(v);
          if (w && !confirm(w)) continue;
          S[key].push(v);
          changed = true;
        }
      }
      if (changed) { render(); commit(); runTest(); }
    }
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        add(input.value);
        input.value = '';
      } else if (e.key === 'Backspace' && !input.value && S[key].length) {
        S[key].pop(); render(); commit(); runTest();
      }
    });
    input.addEventListener('blur', () => { if (input.value.trim()) { add(input.value); input.value = ''; } });
    input.addEventListener('paste', e => {
      const t = (e.clipboardData || window.clipboardData).getData('text');
      if (/[\n,;]/.test(t)) { e.preventDefault(); add(t); }
    });
    root.addEventListener('click', e => { if (e.target === root) input.focus(); });
    root.append(input);
    render();
    tagInputs.push({ render });
    return { add };
  }

  const cleanSite = v => {
    v = v.trim().toLowerCase();
    if (!v) return '';
    try { return new URL(v.includes('://') ? v : 'https://' + v).hostname.replace(/^www\./, ''); } catch { return ''; }
  };
  const cleanChannel = v => {
    v = v.trim();
    const m = v.match(/youtube\.com\/(@[^\/?#\s]+|channel\/([^\/?#\s]+))/i);
    if (!m) return v;
    if (m[2]) return m[2];
    try { return decodeURIComponent(m[1]); } catch { return m[1]; }
  };
  const validText = v => N.toSrc(v) !== null;

  // palavra forte que aparece em páginas comuns (endereços, títulos genéricos) bloquearia sites inteiros
  const COMMON = [
    'https://www.youtube.com/watch?v=abc123', 'https://www.tiktok.com/@usuario/video/123456',
    'https://x.com/usuario/status/123456', 'https://www.google.com/search?q=receita+de+bolo',
    'https://www.instagram.com/reel/abc/', 'Novo vídeo no canal', 'Minecraft update novo',
    'Zelda review final', 'notícias de hoje', 'jogo novo no Steam', 'home page'
  ];
  function warnCommon(v) {
    const off = Object.fromEntries(N.GROUPS.map(g => [g.id, false]));
    const c = N.compile(N.normalizeSettings({ extraStrong: [v], groups: off, mode: 'normal' }));
    const hit = COMMON.filter(x => c.explain(x, x));
    if (!hit.length) return '';
    return t('warn.common', { w: v, ex: hit.slice(0, 2).join(' · ') });
  }

  function buildTagInputs() {
    strongInput = tagInput($('#ti-extraStrong'), 'extraStrong', { ph: 'ph.strong', validate: validText, warn: warnCommon });
    tagInput($('#ti-extraWeak'), 'extraWeak', { ph: 'ph.weak', validate: validText });
    tagInput($('#ti-extraContext'), 'extraContext', { ph: 'ph.ctx', validate: validText });
    tagInput($('#ti-allowChannels'), 'allowChannels', { ph: 'ph.channels', clean: cleanChannel });
    tagInput($('#ti-allowSites'), 'allowSites', { ph: 'ph.sites', clean: cleanSite });
    tagInput($('#ti-allowPhrases'), 'allowPhrases', { ph: 'ph.phrases', validate: validText });
  }

  // ---------- aba Testar ----------
  const EXAMPLES = [
    'Novo trailer do GTA 6 vazou',
    'Rockstar anuncia data de lançamento',
    'Zelda review final sem spoilers',
    'youtube.com/results?search_query=gta+6',
    'A Lucia trai o Jason?',
    'Minecraft trailer novo'
  ];

  function runTest() {
    const text = $('#t-input').value;
    const box = $('#t-result');
    const addBox = $('#t-add');
    addBox.hidden = true;
    if (!text.trim()) { box.className = 'result'; box.textContent = t('test.empty'); return; }
    const why = N.compile(S).explain(text, undefined);
    if (why) {
      box.className = 'result block';
      box.textContent = t('test.block', { why: I.labelOf(why) });
    } else {
      box.className = 'result pass';
      box.textContent = t('test.pass');
      addBox.hidden = false;
    }
  }

  function wireTest() {
    $('#t-input').addEventListener('input', runTest);
    $('#t-add-btn').addEventListener('click', () => {
      const text = $('#t-input').value.trim().slice(0, 80);
      if (!text || !strongInput) return;
      const before = S.extraStrong.length;
      strongInput.add(text);
      if (S.extraStrong.length > before) $('#t-result').textContent = t('test.added');
    });
    $('#recent-clear').addEventListener('click', async () => {
      await chrome.storage.local.set({ recent: [] });
      renderRecent();
    });
    const ex = $('#t-examples');
    for (const t of EXAMPLES) {
      const b = el('button', 'chip', t);
      b.type = 'button';
      b.addEventListener('click', () => { $('#t-input').value = t; runTest(); });
      ex.append(b);
    }
  }

  // ---------- histórico de bloqueios ----------
  async function renderRecent() {
    const { recent } = await chrome.storage.local.get({ recent: [] });
    const ul = $('#recent-list');
    ul.textContent = '';
    if (!recent.length) { ul.append(el('li', 'muted', t('recent.empty'))); return; }
    for (const r of recent.slice(0, 20)) {
      const li = el('li');
      const when = I.fmtTime(r.t);
      const top = el('div');
      top.append(el('b', '', r.host || '?'), el('span', 'muted', ' · ' + I.labelOf(r.why) + ' · ' + when));
      li.append(top);
      const chips = el('div', 'chips');
      if (r.ch && r.ch.length) {
        for (const c of r.ch) {
          chips.append(el('span', 'chip', c));
          if (/^@|^UC[\w-]{10,}$/.test(c)) {
            const b = el('button', 'btn small', S.allowChannels.includes(c) ? t('recent.allowed') : t('recent.allow', { c }));
            b.type = 'button';
            b.disabled = S.allowChannels.includes(c);
            b.addEventListener('click', () => {
              if (!S.allowChannels.includes(c)) S.allowChannels.push(c);
              b.textContent = t('recent.allowed');
              b.disabled = true;
              tagInputs.forEach(t => t.render());
              commit();
            });
            chips.append(b);
          }
        }
      } else if (/youtube/.test(r.host || '')) {
        chips.append(el('span', 'hint', t('recent.noChannel')));
      }
      if (chips.children.length) li.append(chips);
      ul.append(li);
    }
  }

  // ---------- aba Backup ----------
  function msg(t) { $('#bk-msg').textContent = t; }

  function wireBackup() {
    $('#bk-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nogta6-config.json';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      msg(t('bk.exported'));
    });
    $('#bk-import').addEventListener('click', () => $('#bk-file').click());
    $('#bk-file').addEventListener('change', async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        S = N.normalizeSettings(JSON.parse(await f.text()));
        await persist();
        renderAll();
        msg(t('bk.imported'));
      } catch {
        msg(t('bk.invalid'));
      }
    });
    $('#bk-reset').addEventListener('click', async () => {
      if (!confirm(t('bk.confirmReset'))) return;
      S = N.normalizeSettings(null);
      await persist();
      renderAll();
      msg(t('bk.resetDone'));
    });
    $('#bk-stats').addEventListener('click', async () => {
      if (!confirm(t('bk.confirmStats'))) return;
      await chrome.storage.local.set({ stats: { total: 0, hosts: {}, words: {} } });
      msg(t('bk.statsDone'));
    });
  }

  // ---------- abas ----------
  function showTab(name) {
    if (!$('#tab-' + name)) name = 'geral';
    $$('.tabs button').forEach(b => {
      const on = b.dataset.tab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
    try { history.replaceState(null, '', '#' + name); } catch {}
    if (name === 'testar') renderRecent();
  }

  function applyLang() {
    I.setLang(N.resolveLang(S));
    I.apply();
    $('#lang').value = S.lang;
  }

  function renderAll() {
    applyLang();
    renderStatus();
    renderGeral();
    renderGroups();
    tagInputs.forEach(t => t.render());
    runTest();
  }

  async function init() {
    const { settings } = await chrome.storage.local.get('settings');
    S = N.normalizeSettings(settings);
    lastJson = JSON.stringify(S);
    buildTagInputs();
    wireGeral();
    wireTest();
    wireBackup();
    $$('.tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
    $('#lang').addEventListener('change', e => { S.lang = e.target.value; commit(); renderAll(); renderRecent(); });
    showTab(location.hash.slice(1));
    renderAll();

    // mudanças feitas em outro lugar (ex.: popup)
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes.settings) return;
      const next = N.normalizeSettings(changes.settings.newValue);
      if (JSON.stringify(next) === lastJson) return;
      S = next;
      lastJson = JSON.stringify(S);
      renderAll();
    });
    // mantém o status e a pausa atualizados
    setInterval(() => { renderStatus(); renderGeral(); }, 30000);
  }

  init();
})();
