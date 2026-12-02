const N = self.NOGTA;
const I = self.NOGTA_I18N;
const t = I.t;
const $ = id => document.getElementById(id);
const EMPTY = { total: 0, hosts: {}, words: {} };
let S = N.normalizeSettings(null);


async function activeTab() {
  try { return (await chrome.tabs.query({ active: true, currentWindow: true }))[0]; } catch { return null; }
}

async function save(patch) {
  S = { ...S, ...patch };
  await chrome.storage.local.set({ settings: S });   // as abas abertas aplicam na hora (storage.onChanged)
  renderStatus();
}

function renderStatus() {
  const now = Date.now();
  const pill = $('status');
  const paused = S.enabled && S.pauseUntil > now;
  let cls = 'ok', txt = t('status.active');
  if (!S.enabled) { cls = 'off'; txt = t('status.off'); }
  else if (paused) { cls = 'warn'; txt = t('status.pausedUntil', { t: I.fmtTime(S.pauseUntil) }); }
  else if (!N.isActive(S)) { cls = 'off'; txt = t('status.expired', { d: I.fmtDate(S.expireAt) }); }
  pill.className = 'pill ' + cls;
  pill.textContent = txt;
  $('sw-enabled').checked = S.enabled;
  $('sw-gta5').checked = S.groups.gta5;
  $('btn-pause').hidden = !S.enabled;
  $('btn-pause').textContent = paused ? t('btn.resume') : t('btn.pause');
}

function fill(ul, obj) {
  ul.textContent = '';
  const rows = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = t('list.empty');
    ul.append(li);
    return;
  }
  for (const [k, v] of rows) {
    const li = document.createElement('li');
    const a = document.createElement('span');
    const b = document.createElement('span');
    a.textContent = I.labelOf(k);
    b.textContent = v;
    li.append(a, b);
    ul.append(li);
  }
}

async function renderStats() {
  const { stats } = await chrome.storage.local.get({ stats: EMPTY });
  let n = 0;
  const tab = await activeTab();
  if (tab) {
    try {
      const key = 'tab:' + tab.id;
      n = (await chrome.storage.session.get(key))[key] || 0;
    } catch {}
  }
  $('tab').textContent = n;
  $('total').textContent = stats.total || 0;
  fill($('hosts'), stats.hosts);
  fill($('words'), stats.words);
}

$('sw-enabled').addEventListener('change', e => save({ enabled: e.target.checked }));
$('sw-gta5').addEventListener('change', e => save({ groups: { ...S.groups, gta5: e.target.checked } }));
$('btn-pause').addEventListener('click', () => {
  const paused = S.pauseUntil > Date.now();
  save({ pauseUntil: paused ? 0 : Date.now() + 60 * 60 * 1000 });
});
$('btn-options').addEventListener('click', () => { chrome.runtime.openOptionsPage(); window.close(); });
$('btn-leak').addEventListener('click', () => { chrome.tabs.create({ url: chrome.runtime.getURL('options.html#testar') }); window.close(); });
$('lang').addEventListener('change', e => { save({ lang: e.target.value }); applyLang(); });
$('reset').addEventListener('click', async () => {
  await chrome.storage.local.set({ stats: EMPTY });
  const tab = await activeTab();
  if (tab) { try { await chrome.storage.session.remove('tab:' + tab.id); } catch {} }
  renderStats();
});

function applyLang() {
  I.setLang(N.resolveLang(S));
  I.apply();
  $('lang').value = S.lang;
  renderStatus();
  renderStats();
}

(async () => {
  const { settings } = await chrome.storage.local.get('settings');
  S = N.normalizeSettings(settings);
  applyLang();
  renderStatus();
  renderStats();
})();
