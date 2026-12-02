(async () => {
  const N = self.NOGTA;

  // configurações salvas pela página de opções
  let raw;
  try { raw = (await chrome.storage.local.get('settings')).settings; } catch {}

  const host = location.hostname;
  // sites de feed infinito: título/meta da página não dizem nada sobre o vídeo atual, então só a URL bloqueia a página
  const isFeed = /(^|\.)(tiktok|instagram|facebook|x|twitter|reddit|kick|twitch)\.(com|tv)$/.test(host);
  const isYT = host === 'youtube.com' || host.endsWith('.youtube.com');
  const COMMENT_Q = N.COMMENT_SELECTORS.join(',');

  const BASE_CARDS = [
    // YouTube
    'ytd-video-renderer', 'ytd-rich-item-renderer', 'ytd-compact-video-renderer',
    'ytd-grid-video-renderer', 'ytd-reel-item-renderer', 'ytm-shorts-lockup-view-model',
    'yt-lockup-view-model', 'ytd-playlist-renderer', 'ytd-channel-renderer',
    'ytd-rich-section-renderer'
  ];
  const GENERIC_CARDS = [
    // posts e listas em geral
    'shreddit-post', 'article', '[data-testid="tweet"]', '[data-testid="cellInnerDiv"]',
    '[data-testid="trend"]', 'div.g', 'li', '.card', '.post', '.thing', 'tr'
  ];
  // cards de vídeo do YouTube (os únicos que a whitelist de canais protege; comentários não)
  const VIDEO_CARD = BASE_CARDS.join(',');

  // ---------- configuração (pode ser trocada ao vivo, sem recarregar a aba) ----------
  let settings, cfg, explain, ALLOW_CH, commentsOff, CARD, enabled, MSGL;

  function siteAllowed() {
    return cfg.allowSites.some(s => {
      s = String(s).toLowerCase().replace(/^www\./, '').trim();
      return s && (host === s || host.endsWith('.' + s));
    });
  }

  function configure(rawSettings) {
    settings = N.normalizeSettings(rawSettings);
    const c = N.compile(settings);
    cfg = c.cfg;
    explain = c.explain;
    ALLOW_CH = new Set(cfg.allowChannels.map(x => N.nameKey(String(x).replace(/^@/, ''))).filter(Boolean));
    commentsOff = cfg.commentsMode === 'off';
    MSGL = N.MSG[N.resolveLang(settings)];
    CARD = [...BASE_CARDS, ...(commentsOff ? [] : N.COMMENT_SELECTORS), ...GENERIC_CARDS].join(',');
    enabled = N.isActive(settings) && !siteAllowed();
  }

  configure(raw);
  if (!enabled) return;                       // desligada, pausada, expirada ou site liberado

  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'CODE', 'TITLE', 'HEAD']);
  let blocked = false;
  let observer = null;

  // ---------- canais do YouTube ----------
  const CH_PATH = /^\/(?:@([^\/?#]+)|channel\/([^\/?#]+)|c\/([^\/?#]+)|user\/([^\/?#]+))/;

  // devolve {id, label} de um link de canal (relativo ou absoluto), ou null
  function channelFromHref(href) {
    try {
      const u = new URL(href, location.href);
      if (u.hostname !== 'youtube.com' && !u.hostname.endsWith('.youtube.com')) return null;
      const m = decodeURIComponent(u.pathname).match(CH_PATH);
      if (!m) return null;
      return m[1] ? { id: m[1], label: '@' + m[1] } : { id: m[2] || m[3] || m[4], label: m[2] || m[3] || m[4] };
    } catch { return null; }
  }

  // o YouTube costuma repetir o nome do canal (texto + tooltip): "NomeNome" ou "Nome Nome"
  function undouble(t) {
    const h = Math.floor(t.length / 2);
    if (t.length % 2 === 0 && t.slice(0, h) === t.slice(h)) return t.slice(0, h);
    if (t.length % 2 === 1 && t[h] === ' ' && t.slice(0, h) === t.slice(h + 1)) return t.slice(0, h);
    return t;
  }

  // canais encontrados dentro de um elemento: chaves normalizadas + rótulos legíveis
  function channelsIn(el) {
    const keys = new Set();
    const labels = [];
    const add = (rawName, label) => {
      const k = N.nameKey(rawName);
      if (!k || keys.has(k)) return;
      keys.add(k);
      labels.push(label || rawName);
    };
    const nameOf = n => {
      const t = undouble((n.textContent || '').replace(/\s+/g, ' ').trim());
      return t && t.length < 80 ? t : '';
    };
    for (const a of el.querySelectorAll('a[href]')) {
      const c = channelFromHref(a.getAttribute('href') || '');
      if (!c) continue;
      add(c.id, c.label);
      const t = nameOf(a);
      if (t) add(t);
    }
    for (const n of el.querySelectorAll('ytd-channel-name, ytd-channel-name yt-formatted-string, #channel-name yt-formatted-string')) {
      const t = nameOf(n);
      if (t) add(t);
    }
    return { keys, labels };
  }

  let navPending = false;   // YouTube navegando entre páginas sem recarregar
  let waitSince = Date.now();
  let trusted = false;            // estamos num vídeo de canal liberado
  let channelPageTrusted = false; // estamos na página de um canal liberado
  let ownerLabels = [];
  let spaNav = false;

  const isWatch = () => isYT && ALLOW_CH.size > 0 && location.pathname === '/watch';

  function pathChannelKey() {
    if (!isYT || !ALLOW_CH.size) return null;
    let p = location.pathname;
    try { p = decodeURIComponent(p); } catch {}
    const m = p.match(CH_PATH);
    return m ? N.nameKey(m[1] || m[2] || m[3] || m[4]) : null;
  }

  // true = dono liberado, false = não liberado, null = ainda não carregou
  function ownerAllowed() {
    if (navPending) return null;
    const o = document.querySelector('ytd-watch-metadata ytd-video-owner-renderer, ytd-watch-metadata #owner, #above-the-fold #owner, ytd-video-owner-renderer');
    const info = o ? channelsIn(o) : { keys: new Set(), labels: [] };
    // fonte extra: microdados do <head>/<body> da página de vídeo (chegam antes da interface)
    const ms = document.querySelector('[itemprop="author"]');
    if (ms) {
      const extra = channelsIn(ms);
      for (const k of extra.keys) info.keys.add(k);
      info.labels.push(...extra.labels);
      for (const l of ms.querySelectorAll('link[itemprop="name"],meta[itemprop="name"]')) {
        const raw = l.getAttribute('content') || l.getAttribute('href') || '';
        const k = N.nameKey(raw);
        if (k) { info.keys.add(k); info.labels.push(raw); }
      }
      for (const l of ms.querySelectorAll('link[itemprop="url"]')) {
        const c = channelFromHref(l.getAttribute('href') || '');
        if (c) { const k = N.nameKey(c.id); if (k) { info.keys.add(k); info.labels.push(c.label); } }
      }
    }
    // fonte extra: dados embutidos no HTML da página (só valem até a primeira navegação interna)
    if (!info.keys.size && !spaNav) {
      for (const sc of document.scripts) {
        const tx = sc.textContent || '';
        if (tx.length < 500 || tx.indexOf('ownerProfileUrl') < 0 && tx.indexOf('"videoDetails"') < 0) continue;
        const m = tx.match(/"ownerProfileUrl":"([^"]+)"/);
        if (m) { const c = channelFromHref(m[1].replace(/\\u0026/g, '&')); if (c) { const k = N.nameKey(c.id); if (k) { info.keys.add(k); info.labels.push(c.label); } } }
        const n = tx.match(/"ownerChannelName":"([^"]+)"/);
        if (n) { const k = N.nameKey(n[1]); if (k) { info.keys.add(k); info.labels.push(n[1]); } }
        const i = tx.match(/"videoDetails":\{[^}]*?"channelId":"(UC[\w-]+)"/);
        if (i) { info.keys.add(N.nameKey(i[1])); info.labels.push(i[1]); }
        if (info.keys.size) break;
      }
    }
    // último recurso: primeiro link de canal dentro dos metadados do vídeo
    if (!info.keys.size) {
      const w = document.querySelector('ytd-watch-metadata, #above-the-fold');
      if (w) for (const a of w.querySelectorAll('a[href]')) {
        const c = channelFromHref(a.getAttribute('href') || '');
        if (c) { info.keys.add(N.nameKey(c.id)); info.labels.push(c.label); const t = undouble((a.textContent || '').replace(/\s+/g, ' ').trim()); if (t && t.length < 80) info.keys.add(N.nameKey(t)); break; }
      }
    }
    if (!info.keys.size) return null;
    ownerLabels = info.labels.slice(0, 3);
    return [...info.keys].some(k => ALLOW_CH.has(k));
  }

  function updateTrusted() {
    trusted = isWatch() && ownerAllowed() === true;
    const k = pathChannelKey();
    channelPageTrusted = !!k && ALLOW_CH.has(k);
  }

  const inTrustedZone = el => trusted && !!el.closest('ytd-watch-metadata');

  const trustedCard = card =>
    !!card && ALLOW_CH.size > 0 && card.matches(VIDEO_CARD) &&
    (channelPageTrusted || [...channelsIn(card).keys].some(k => ALLOW_CH.has(k)));

  if (isYT) {
    document.addEventListener('yt-navigate-start', () => { navPending = true; spaNav = true; waitSince = Date.now(); });
    document.addEventListener('yt-navigate-finish', () => { navPending = false; schedule(document.documentElement); });
  }

  // enquanto não sabemos o dono do vídeo, a página fica invisível (evita spoiler piscando)
  let holdEl = null;
  function hold() {
    if (holdEl) return;
    holdEl = document.createElement('style');
    holdEl.textContent = 'html{visibility:hidden!important}';
    document.documentElement.appendChild(holdEl);
  }
  function release() {
    if (holdEl) { holdEl.remove(); holdEl = null; }
  }
  let retry = null;
  function armRetry() {
    if (retry) return;
    retry = setTimeout(() => { retry = null; schedule(document.documentElement); }, 8100);
  }

  // ---------- contador e histórico (só nomes da lista, site e canal; nunca o texto) ----------
  let hits = 0;
  let words = {};
  let logBuf = [];
  let sendTimer = null;

  function flushStats() {
    sendTimer = null;
    if (!hits) return;
    const payload = { type: 'nogta', hits, words, host, log: logBuf.map(({ why, ch }) => ({ why, ch })) };
    hits = 0;
    words = {};
    logBuf = [];
    try {
      const r = chrome.runtime.sendMessage(payload);
      if (r && r.catch) r.catch(() => {});
    } catch {}
  }

  function record(why, el) {
    hits++;
    words[why] = (words[why] || 0) + 1;
    let ch = [];
    if (el && isYT) { try { ch = channelsIn(el).labels.slice(0, 3); } catch {} }
    const k = why + '|' + ch.join(',');
    if (logBuf.length < 10 && !logBuf.some(e => e.k === k)) logBuf.push({ k, why, ch });
    if (!sendTimer) sendTimer = setTimeout(flushStats, 600);
  }

  // ---------- esconder seção de comentários/chat inteira (commentsMode = 'hide') ----------
  let hideStyle = null;
  function applyHideCss() {
    if (cfg.commentsMode === 'hide') {
      if (hideStyle) return;
      hideStyle = document.createElement('style');
      hideStyle.textContent = N.HIDE_SELECTORS.join(',') + '{display:none!important}';
      (document.head || document.documentElement).appendChild(hideStyle);
    } else if (hideStyle) {
      hideStyle.remove();
      hideStyle = null;
    }
  }
  applyHideCss();

  // ---------- bloqueio de página ----------
  function blockPage(why) {
    if (blocked) return;
    blocked = true;
    if (observer) observer.disconnect();
    record('página: ' + why);
    if (ownerLabels.length && logBuf.length) logBuf[logBuf.length - 1].ch = ownerLabels;
    clearTimeout(sendTimer);
    flushStats();
    try { window.stop(); } catch {}
    document.documentElement.innerHTML =
      '<head><meta charset="utf-8"><title>' + MSGL.blockedTitle + '</title></head>' +
      '<body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#111;color:#eee;font-family:sans-serif;text-align:center">' +
      '<div><h1>🚫 ' + MSGL.blockedTitle + '</h1><p>' + MSGL.blockedBody + '</p>' + (ownerLabels.length ? '<p style="opacity:.6;font-size:13px">' + (MSGL === N.MSG.en ? 'Detected channel: ' : 'Canal detectado: ') + ownerLabels.join(', ').replace(/[<>&]/g, '') + '</p>' : '') + '<p style="opacity:.5;font-size:12px">' + String(why).replace(/[<>&]/g, '') + '</p></div></body>';
    // sites de página única (TikTok, X...) trocam a URL sem recarregar: ao sair da URL bloqueada, recarrega
    const blockedUrl = location.href;
    setInterval(() => { if (location.href !== blockedUrl) location.reload(); }, 400);
  }

  const WAIT = 'wait';
  let lastKey = '';
  let lastRes = null;

  // devolve o motivo (string), null (pode mostrar) ou WAIT (ainda decidindo)
  function pageBad() {
    if (window !== window.top) return null;
    if (isWatch()) {
      const a = ownerAllowed();
      if (a === true) { release(); return null; }
      if (a === null && Date.now() - waitSince < 8000) { hold(); armRetry(); return WAIT; }
    }
    // página de um canal liberado: não bloqueia
    const ck = pathChannelKey();
    if (ck && ALLOW_CH.has(ck)) { release(); return null; }
    // só refaz a análise quando URL, título ou o <head> mudaram (sites como o TikTok mexem no DOM o tempo todo)
    const key = location.href + '\n' + document.title + '\n' + (document.head ? document.head.childElementCount : 0);
    if (key === lastKey) { release(); return lastRes; }
    let url = location.href;
    try { url = decodeURIComponent(url); } catch {}
    const title = document.title || '';
    const meta = [...document.querySelectorAll(
      'meta[property="og:title"],meta[name="description"],meta[property="og:description"],meta[name="keywords"]'
    )].map(m => m.content || '').join(' ');
    const res = isFeed ? explain(url, url) : (explain(url, url) ||
      explain(title, title + ' ' + url) ||
      explain(meta, meta + ' ' + title + ' ' + url));
    lastKey = key;
    lastRes = res;
    release();
    return res;
  }

  // ---------- esconder / mostrar ----------
  function cardOf(el) {
    const c = el.closest(CARD);
    return c && c !== document.body && c !== document.documentElement ? c : null;
  }

  // vídeo escondido não pode continuar tocando som
  function silence(el) {
    for (const m of el.querySelectorAll('video,audio')) {
      try { m.muted = true; m.pause(); } catch {}
    }
  }
  document.addEventListener('play', e => {
    const t = e.target;
    if (t && t.closest && t.closest('[data-nogta]')) { try { t.muted = true; t.pause(); } catch {} }
  }, true);

  // item que ocupa a tela toda (feed do TikTok, Shorts, Reels): não pode sumir do layout,
  // senão o scroll/"próximo vídeo" do site trava. Nesse caso cobrimos em vez de remover.
  function isFeedItem(el) {
    try {
      const r = el.getBoundingClientRect();
      return r.height >= window.innerHeight * 0.6 && r.width >= Math.min(window.innerWidth * 0.3, 300);
    } catch { return false; }
  }

  const hiddenInfo = new WeakMap();

  function addOverlay(el) {
    const wasStatic = getComputedStyle(el).position === 'static';
    if (wasStatic) el.style.position = 'relative';
    const o = document.createElement('div');
    o.setAttribute('data-nogta-overlay', '1');
    o.textContent = MSGL.overlay;
    o.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;' +
      'background:#111;color:#eee;font:600 16px system-ui,sans-serif;visibility:visible;pointer-events:none;z-index:1';
    el.appendChild(o);
    return { overlay: o, wasStatic };
  }

  // contêiner de vários itens (a lista inteira do feed): nunca esconder, só o item
  function isContainer(el) {
    try {
      return el.querySelectorAll('video').length > 1 || el.querySelectorAll(CARD).length >= 3;
    } catch { return false; }
  }

  function hide(el, why) {
    if (!el || !el.style || el.dataset.nogta) return;
    if (isContainer(el)) return false;
    if (isFeedItem(el)) {
      el.dataset.nogta = 'cover';
      hiddenInfo.set(el, addOverlay(el));
      el.style.setProperty('visibility', 'hidden', 'important');
    } else {
      el.dataset.nogta = '1';
      el.style.setProperty('display', 'none', 'important');
    }
    silence(el);
    record(why, el);
    return true;
  }

  function unhide(el) {
    const info = hiddenInfo.get(el);
    el.removeAttribute('data-nogta');
    el.style.removeProperty('display');
    el.style.removeProperty('visibility');
    if (info) {
      if (info.overlay.parentNode) info.overlay.remove();
      if (info.wasStatic) el.style.removeProperty('position');
      hiddenInfo.delete(el);
    }
  }

  // Sites como o TikTok reaproveitam o mesmo elemento para vídeos diferentes.
  // Quando o conteúdo de algo escondido muda, reavalia e mostra de volta se ficou limpo.
  function cardWhy(el) {
    if (trustedCard(el) || inTrustedZone(el)) return null;
    const text = (el.textContent || '').slice(0, 6000);
    const w = explain(text, text);
    if (w) return w;
    for (const a of el.querySelectorAll('img,a[href],[aria-label],[title]')) {
      const v = (a.getAttribute('alt') || '') + ' ' + (a.getAttribute('title') || '') + ' ' + (a.getAttribute('aria-label') || '');
      let link = (a.getAttribute('href') || a.getAttribute('src') || '').slice(0, 500);
      try { link = decodeURIComponent(link); } catch {}
      const why = explain(v, text + ' ' + v) || (link ? explain(link, '') : null);
      if (why) return why;
    }
    return null;
  }

  const recheck = new Set();
  let recheckTimer = null;

  function queueRecheck(el) {
    recheck.add(el);
    if (!recheckTimer) recheckTimer = setTimeout(runRecheck, 350);
  }

  function runRecheck() {
    recheckTimer = null;
    const batch = [...recheck];
    recheck.clear();
    for (const el of batch) {
      if (!enabled || !el.isConnected || !el.hasAttribute('data-nogta')) continue;
      if (cardWhy(el)) silence(el); else unhide(el);
    }
  }

  function handleText(node) {
    const v = node.nodeValue;
    if (!v || v.length < 3) return;
    const p = node.parentElement;
    if (!p || SKIP.has(p.tagName)) return;
    // o contexto (texto do card) só é calculado quando uma palavra fraca bate
    const lazy = () => {
      const c = cardOf(p);
      return c ? c.textContent.slice(0, 4000) : (p.textContent || '').slice(0, 1500);
    };
    const why = explain(v, lazy);
    if (!why) return;
    if (p.isContentEditable || p.closest('[data-nogta]')) return;
    if (commentsOff && p.closest(COMMENT_Q)) return;
    const card = cardOf(p);
    if (trustedCard(card) || inTrustedZone(p)) return;
    if (card && card.textContent.length < 6000 && hide(card, why) !== false) return;
    if (p !== document.body && (p.textContent || '').length < 400) hide(p, why);
    else if (card && card.textContent.length < 6000) { /* contêiner grande: ignora */ }
    else { node.nodeValue = '[bloqueado]'; record(why); }
  }

  function checkAttrs(root) {
    for (const el of root.querySelectorAll('img,a[href],[aria-label],[title]')) {
      if (el.dataset && el.dataset.nogta) continue;
      const v = (el.getAttribute('alt') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || '');
      let link = (el.getAttribute('href') || el.getAttribute('src') || '').slice(0, 500);
      try { link = decodeURIComponent(link); } catch {}
      const lazy = () => {
        const c = cardOf(el);
        return (c ? c.textContent.slice(0, 4000) : '') + ' ' + v;
      };
      const why = explain(v, lazy) || (link ? explain(link, '') : null);
      if (!why) continue;
      if (el.closest('[data-nogta]')) continue;
      if (commentsOff && el.closest(COMMENT_Q)) continue;
      const card = cardOf(el);
      if (trustedCard(card) || inTrustedZone(el)) continue;
      if (hide(card || el, why) === false && card && el !== card && !isContainer(el)) hide(el, why);
    }
  }

  function scan(root) {
    if (!root || root.nodeType !== 1 || SKIP.has(root.tagName)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) handleText(n);
    checkAttrs(root);
  }

  // ---------- fila de trabalho ----------
  const pending = new Set();
  let queued = false;

  function flush() {
    queued = false;
    if (!enabled) { pending.clear(); return; }
    const why = pageBad();
    if (why === WAIT) return;          // fica na fila até saber o dono do vídeo
    if (why) { blockPage(why); return; }
    updateTrusted();
    const batch = [...pending];
    pending.clear();
    for (const n of batch) {
      if (!n.isConnected) continue;
      if (n.nodeType === 3) handleText(n);
      else if (n.nodeType === 1) scan(n);
    }
  }

  function schedule(n) {
    pending.add(n);
    if (queued) return;
    queued = true;
    requestAnimationFrame(flush);
  }

  // ---------- mudou a configuração: aplica na hora, sem recarregar ----------
  function reconfigure(newRaw) {
    if (blocked) { location.reload(); return; }     // a página foi trocada pela tela de bloqueio
    configure(newRaw);
    for (const el of document.querySelectorAll('[data-nogta]')) unhide(el);
    lastKey = '';
    lastRes = null;
    release();
    applyHideCss();
    if (enabled) schedule(document.documentElement);   // varre de novo com as regras novas
  }

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.settings) reconfigure(changes.settings.newValue);
    });
  } catch {}

  // checagem imediata pela URL, antes de qualquer coisa carregar
  const first = pageBad();
  if (first && first !== WAIT) { blockPage(first); return; }

  observer = new MutationObserver(muts => {
    if (!enabled) return;
    for (const m of muts) {
      const base = m.type === 'characterData' ? m.target.parentElement : m.target;
      const h = base && base.closest ? base.closest('[data-nogta]') : null;
      if (h) { queueRecheck(h); continue; }          // mudou algo dentro de um item escondido
      if (m.type === 'characterData') schedule(m.target);
      else m.addedNodes.forEach(schedule);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  function init() {
    if (!enabled) return;
    const why = pageBad();
    if (why === WAIT) { schedule(document.documentElement); return; }
    if (why) { blockPage(why); return; }
    updateTrusted();
    scan(document.body);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
