importScripts('words.js');

// ---------- fila: evita corrida ao gravar contadores ----------
let chain = Promise.resolve();
const queue = fn => { chain = chain.then(fn).catch(() => {}); };

// ---------- selo "OFF" no ícone quando a extensão não está filtrando ----------
async function refreshBadge() {
  const { settings } = await chrome.storage.local.get('settings');
  const s = NOGTA.normalizeSettings(settings);
  await chrome.action.setBadgeBackgroundColor({ color: '#6b7280' });
  await chrome.action.setBadgeText({ text: NOGTA.isActive(s) ? '' : 'OFF' });
  await chrome.alarms.clear('pause-end');
  if (s.pauseUntil > Date.now()) chrome.alarms.create('pause-end', { when: s.pauseUntil + 500 });
}

chrome.runtime.onInstalled.addListener(details => {
  chrome.alarms.create('tick', { periodInMinutes: 30 });
  refreshBadge();
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
});
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('tick', { periodInMinutes: 30 });
  refreshBadge();
});
chrome.alarms.onAlarm.addListener(() => { refreshBadge(); });
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.settings) refreshBadge();
});

// ---------- contadores (só nomes da lista e domínio, nunca o conteúdo da página) ----------
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg || msg.type !== 'nogta' || !(msg.hits > 0)) return;
  const tabId = sender.tab ? sender.tab.id : null;

  queue(async () => {
    const { stats } = await chrome.storage.local.get({ stats: { total: 0, hosts: {}, words: {} } });
    stats.total += msg.hits;
    const host = String(msg.host || '?').slice(0, 100);
    stats.hosts[host] = (stats.hosts[host] || 0) + msg.hits;
    for (const [w, n] of Object.entries(msg.words || {})) {
      const k = String(w).slice(0, 60);
      stats.words[k] = (stats.words[k] || 0) + n;
    }
    await chrome.storage.local.set({ stats });

    // histórico dos últimos bloqueios: site, motivo e canal (nunca o conteúdo)
    if (Array.isArray(msg.log) && msg.log.length) {
      const { recent } = await chrome.storage.local.get({ recent: [] });
      const t = Date.now();
      for (const e of msg.log.slice(0, 10)) {
        recent.unshift({
          t, host,
          why: String(e.why || '').slice(0, 60),
          ch: (Array.isArray(e.ch) ? e.ch : []).slice(0, 3).map(x => String(x).slice(0, 80))
        });
      }
      recent.length = Math.min(recent.length, 30);
      await chrome.storage.local.set({ recent });
    }

    if (tabId != null) {
      const key = 'tab:' + tabId;
      const r = await chrome.storage.session.get(key);
      const n = (r[key] || 0) + msg.hits;
      await chrome.storage.session.set({ [key]: n });
      await chrome.action.setBadgeBackgroundColor({ tabId, color: '#d33' });
      await chrome.action.setBadgeText({ tabId, text: n > 99 ? '99+' : String(n) });
    }
  });
});

// zera o contador da aba quando ela recarrega ou fecha
chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === 'loading') queue(() => chrome.storage.session.remove('tab:' + tabId));
});
chrome.tabs.onRemoved.addListener(tabId => {
  queue(() => chrome.storage.session.remove('tab:' + tabId));
});
