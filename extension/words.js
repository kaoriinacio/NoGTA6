// ============================================================
//  NoGTA6 - núcleo: listas padrão + compilador das configurações.
//  As configurações do usuário ficam em chrome.storage.local ("settings")
//  e são editadas pela página de opções (ícone da extensão > Configurar).
//  Os textos são normalizados antes de comparar: minúsculas, sem acento,
//  sem apóstrofo, e  _ - . / : + & = ? |  viram espaço.
// ============================================================
self.NOGTA = (() => {
  // ---------- listas padrão ----------
  const CATALOG = {
    strong: [
      // nome do jogo, todas as variações
      { group: 'nome', label: 'gta 6', src: '\\bg ?t ?a ?(?:6|vi|06|seis)\\b' },
      { group: 'nome', label: 'grand theft auto 6', src: '\\bgrand theft auto ?(?:6|vi|06|seis)\\b' },
      // hashtag genérica #gta (texto) e links de tag (/tag/gta, /hashtag/gta): costumam carregar GTA 6
      { group: 'nome', label: '#gta', src: '\\b(?:tag|tags|hashtag|hashtags) (?:gta|grand theft auto)\\b' },
      // elenco (nomes completos, só existem no GTA 6)
      { group: 'elenco', label: 'lucia caminos', src: '\\blucia caminos\\b' },
      { group: 'elenco', label: 'jason duval', src: '\\bjason duval\\b' },
      { group: 'elenco', label: 'cal hampton', src: '\\bcal hampton\\b' },
      { group: 'elenco', label: 'boobie ike', src: '\\bboobie ike\\b' },
      { group: 'elenco', label: 'dre quan priest', src: '\\bdre ?quan priest\\b' },
      { group: 'elenco', label: 'real dimez', src: '\\breal dimez\\b' },
      { group: 'elenco', label: 'raul bautista', src: '\\braul bautista\\b' },
      { group: 'elenco', label: 'brian heder', src: '\\bbrian heder\\b' },
      // locais (únicos do jogo)
      { group: 'locais', label: 'leonida', src: '\\bleonida\\b' },
      { group: 'locais', label: 'port gellhorn', src: '\\bport gellhorn\\b' },
      { group: 'locais', label: 'grassrivers', src: '\\bgrassrivers?\\b' },
      { group: 'locais', label: 'kalaga', src: '\\bkalaga\\b' },
      // protagonistas citados juntos
      { group: 'dupla', label: 'lucia + jason', src: '\\blucia\\b.{0,40}\\bjason\\b' },
      { group: 'dupla', label: 'lucia + jason', src: '\\bjason\\b.{0,40}\\blucia\\b' },
      { group: 'dupla', label: 'vice city 2026', src: '\\bvice city\\b.{0,60}\\b(?:lucia|jason|leonida|2025|2026)\\b' },
      // GTA V / GTA Online (liga e desliga no popup)
      { group: 'gta5', label: 'gta 5', src: '\\bg ?t ?a ?(?:v|5|05|cinco)\\b' },
      { group: 'gta5', label: 'grand theft auto 5', src: '\\bgrand theft auto ?(?:v|5)\\b' },
      { group: 'gta5', label: 'gta online', src: '\\bg ?t ?a ?online\\b' },
      { group: 'gta5', label: 'gta rp', src: '\\bg ?t ?a ?rp\\b' },
      { group: 'gta5', label: 'fivem', src: '\\bfivem\\b' },
      { group: 'gta5', label: 'trevor philips', src: '\\btrevor philips\\b' },
      { group: 'gta5', label: 'michael de santa', src: '\\bmichael de santa\\b' },
      { group: 'gta5', label: 'franklin clinton', src: '\\bfranklin clinton\\b' }
    ],
    weak: [
      // nomes ambíguos
      { group: 'ambiguos', label: 'lucia', src: 'lucia' },
      { group: 'ambiguos', label: 'jason', src: 'jason' },
      { group: 'ambiguos', label: 'vice city', src: 'vice city' },
      { group: 'ambiguos', label: 'vice beach', src: 'vice beach' },
      { group: 'ambiguos', label: 'ambrosia', src: 'ambrosia' },
      // tópicos / spoiler
      { group: 'topicos', label: 'trailer', src: 'trailers?' },
      { group: 'topicos', label: 'teaser', src: 'teasers?' },
      { group: 'topicos', label: 'leak', src: 'leaks?|leaked|leaker' },
      { group: 'topicos', label: 'vazamento', src: 'vaza\\w*|vazamentos?' },
      { group: 'topicos', label: 'spoiler', src: 'spoilers?' },
      { group: 'topicos', label: 'walkthrough', src: 'walkthroughs?' },
      { group: 'topicos', label: 'gameplay', src: 'gameplay' },
      { group: 'topicos', label: 'review', src: 'reviews?' },
      { group: 'topicos', label: 'análise', src: 'analises?' },
      { group: 'topicos', label: 'detonado', src: 'detonado' },
      { group: 'topicos', label: 'zerado', src: 'zerado|zerei' },
      { group: 'topicos', label: 'lançamento', src: 'lancamentos?' },
      { group: 'topicos', label: 'release', src: 'releases?' },
      { group: 'topicos', label: 'preload', src: 'preloads?|pre ?loads?' },
      { group: 'topicos', label: 'pré-venda', src: 'pre ?orders?|pre ?vendas?' },
      { group: 'topicos', label: 'adiado', src: 'adiado|delay\\w*' },
      { group: 'topicos', label: 'data', src: 'data|date' },
      { group: 'topicos', label: 'mapa', src: 'mapa|map' },
      { group: 'topicos', label: 'história', src: 'story|historia' },
      { group: 'topicos', label: 'final', src: 'ending|final|finais' },
      { group: 'topicos', label: 'campanha', src: 'campanha|campaign' },
      { group: 'topicos', label: 'missões', src: 'missao|missoes|missions?' },
      { group: 'topicos', label: 'personagens', src: 'personagens|characters?' },
      { group: 'topicos', label: 'protagonistas', src: 'protagonistas?' },
      { group: 'topicos', label: 'easter egg', src: 'easter eggs?' },
      { group: 'topicos', label: 'impressões', src: 'impressoes|impressions' },
      { group: 'topicos', label: 'metacritic', src: 'metacritic' },
      { group: 'topicos', label: 'nota', src: 'nota' },
      { group: 'topicos', label: 'dlc', src: 'dlcs?' },
      { group: 'topicos', label: 'patch', src: 'patch' },
      { group: 'topicos', label: 'primeiras horas', src: 'primeiras horas|first hours' },
      { group: 'topicos', label: 'preview', src: 'preview' },
      { group: 'topicos', label: 'comparação', src: 'comparacao|comparison' },
      { group: 'topicos', label: 'gráficos', src: 'graficos|graphics' },
      { group: 'topicos', label: 'rumores', src: 'rumou?rs?|rumores?' }
    ],
    // contexto: palavras que ativam o filtro "fraco"  [nome, regex]
    context: [
      ['gta', 'gta'],
      ['g.t.a', 'g\\.t\\.a'],
      ['grand theft auto', 'grand theft auto'],
      ['rockstar', 'rockstar'],
      ['take-two', 'take.?two']
    ]
  };

  const GROUPS = [
    { id: 'nome', kind: 'strong', title: 'Nome do jogo', desc: 'GTA 6, GTA VI, GTA6, Grand Theft Auto VI e variações.' },
    { id: 'elenco', kind: 'strong', title: 'Elenco', desc: 'Nomes completos dos personagens (só existem no GTA 6).' },
    { id: 'locais', kind: 'strong', title: 'Locais', desc: 'Lugares que só existem no jogo.' },
    { id: 'dupla', kind: 'strong', title: 'Protagonistas juntos', desc: 'Lucia e Jason citados na mesma frase, e Vice City com datas/nomes do jogo.' },
    { id: 'gta5', kind: 'strong', title: 'GTA V / GTA Online', desc: 'GTA 5, GTA V, #gtav, GTA Online, GTA RP, FiveM e personagens do 5. É o interruptor "GTA V" do popup.' },
    { id: 'ambiguos', kind: 'weak', title: 'Nomes ambíguos', desc: 'Nomes que também existem fora do jogo (Lucia, Jason, Vice City...).' },
    { id: 'topicos', kind: 'weak', title: 'Tópicos de spoiler', desc: 'Trailer, leak, mapa, final, review, data de lançamento...' }
  ];

  const HIDE_SELECTORS = ['ytd-comments', 'ytd-live-chat-frame', 'shreddit-comment-tree'];
  const COMMENT_SELECTORS = [
    'ytd-comment-thread-renderer', 'ytd-comment-view-model', 'ytd-comment-renderer',
    'yt-live-chat-text-message-renderer', 'yt-live-chat-paid-message-renderer',
    'shreddit-comment', '.chat-line__message', '[data-a-target="chat-line-message"]'
  ];

  // ---------- configurações ----------
  const DEFAULT_SETTINGS = {
    enabled: true,             // liga/desliga geral
    lang: '',                  // idioma da interface: '' = automático (navegador) | 'pt' | 'en'
    pauseUntil: 0,             // pausada até este timestamp (ms)
    expireAt: '',              // 'AAAA-MM-DD': depois dessa data a extensão para sozinha
    mode: 'normal',            // 'normal' | 'paranoid' (esconde TUDO que cita GTA/Rockstar)
    commentsMode: 'filter',    // 'filter' | 'hide' | 'off'
    groups: { nome: true, elenco: true, locais: true, dupla: true, gta5: true, ambiguos: true, topicos: true },
    disabledDefaults: [],      // palavras padrão desligadas individualmente
    extraStrong: [], extraWeak: [], extraContext: [],
    allowSites: [], allowChannels: [], allowPhrases: []
  };

  const clampList = (v, n = 500) => Array.isArray(v)
    ? [...new Set(v.filter(x => typeof x === 'string').map(x => x.trim().slice(0, 200)).filter(Boolean))].slice(0, n)
    : [];

  function normalizeSettings(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const s = {
      enabled: typeof r.enabled === 'boolean' ? r.enabled : true,
      pauseUntil: Number.isFinite(r.pauseUntil) ? r.pauseUntil : 0,
      expireAt: /^\d{4}-\d{2}-\d{2}$/.test(r.expireAt || '') ? r.expireAt : '',
      lang: r.lang === 'pt' || r.lang === 'en' ? r.lang : '',
      mode: r.mode === 'paranoid' ? 'paranoid' : 'normal',
      commentsMode: ['filter', 'hide', 'off'].includes(r.commentsMode) ? r.commentsMode : 'filter',
      groups: {},
      disabledDefaults: clampList(r.disabledDefaults),
      extraStrong: clampList(r.extraStrong),
      extraWeak: clampList(r.extraWeak),
      extraContext: clampList(r.extraContext),
      allowSites: clampList(r.allowSites),
      allowChannels: clampList(r.allowChannels),
      allowPhrases: clampList(r.allowPhrases)
    };
    for (const g of GROUPS) {
      s.groups[g.id] = r.groups && typeof r.groups[g.id] === 'boolean' ? r.groups[g.id] : true;
    }
    return s;
  }

  function isActive(s, now = Date.now()) {
    if (!s.enabled) return false;
    if (s.pauseUntil && now < s.pauseUntil) return false;
    if (s.expireAt && now > new Date(s.expireAt + 'T23:59:59').getTime()) return false;
    return true;
  }

  const norm = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`´]/g, '').replace(/[_\-.·–—/:|+&=?#]+/g, ' ').replace(/\s+/g, ' ');

  // chave para comparar nomes/handles de canal: sem acento, maiúscula, espaço ou pontuação
  const nameKey = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

  // idioma: o escolhido pelo usuário ('pt' | 'en') ou, se nunca escolheu, o do navegador
  function resolveLang(s) {
    if (s && (s.lang === 'pt' || s.lang === 'en')) return s.lang;
    const nav = typeof navigator !== 'undefined' ? (navigator.language || '') : '';
    return /^pt/i.test(nav) ? 'pt' : 'en';
  }

  // textos mostrados dentro das páginas (aviso sobre vídeo escondido e tela de bloqueio)
  const MSG = {
    pt: {
      overlay: '🚫 Escondido pelo anti-spoiler',
      blockedTitle: 'Bloqueado',
      blockedBody: 'Possível spoiler de GTA 6. Página escondida pela extensão NoGTA6.'
    },
    en: {
      overlay: '🚫 Hidden by the spoiler blocker',
      blockedTitle: 'Blocked',
      blockedBody: 'Possible GTA 6 spoiler. Page hidden by the NoGTA6 extension.'
    }
  };

  // texto digitado pelo usuário -> fonte de regex.  "/.../" = regex avançada; senão texto simples.
  function toSrc(entry) {
    const e = String(entry).trim();
    if (!e) return null;
    if (e.length > 2 && e[0] === '/' && e[e.length - 1] === '/') {
      const src = e.slice(1, -1);
      try { new RegExp(src, 'i'); return src; } catch { return null; }
    }
    const t = norm(e).trim();
    if (!t) return null;
    return '\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, ' ?') + '\\b';
  }

  const NEVER = '(?!)';
  // "#gta" escrito como hashtag (a normalização apaga o #, então testamos no texto cru)
  const RAW_HASH = /#(?:gta|grandtheftauto)(?!\w)/i;

  function compile(raw) {
    const s = normalizeSettings(raw);
    const off = new Set(s.disabledDefaults);
    const invalid = [];

    const strong = [];
    for (const e of CATALOG.strong) {
      if (s.groups[e.group] && !off.has(e.label)) strong.push([e.label, new RegExp(e.src, 'i')]);
    }
    for (const w of s.extraStrong) {
      const src = toSrc(w);
      if (src === null) invalid.push(w); else strong.push([w, new RegExp(src, 'i')]);
    }

    const rawHash = s.groups.nome && !off.has('#gta');
    const weakSrc = [];
    for (const e of CATALOG.weak) {
      if (s.groups[e.group] && !off.has(e.label)) weakSrc.push(e.src);
    }
    for (const w of s.extraWeak) {
      const src = toSrc(w);
      if (src === null) invalid.push(w); else weakSrc.push(src);
    }

    const ctxSrc = CATALOG.context.map(c => c[1]);
    for (const w of s.extraContext) {
      const src = toSrc(w);
      if (src === null) invalid.push(w); else ctxSrc.push(src);
    }

    const allowSrc = [];
    for (const w of s.allowPhrases) {
      const src = toSrc(w);
      if (src === null) invalid.push(w); else allowSrc.push(src);
    }

    const STRONG = new RegExp(strong.length ? strong.map(e => e[1].source).join('|') : NEVER, 'i');
    const WEAK = new RegExp(weakSrc.length ? '\\b(?:' + weakSrc.join('|') + ')\\b' : NEVER, 'i');
    const CTX = new RegExp('\\b(?:' + ctxSrc.join('|') + ')', 'i');
    const ALLOW = allowSrc.length ? new RegExp(allowSrc.join('|'), 'i') : null;
    const paranoid = s.mode === 'paranoid';

    // Devolve o motivo do bloqueio (nome da palavra da lista) ou null.
    // text = trecho a testar; ctxText = texto em volta (card) pra checar contexto.
    function explain(text, ctxText) {
      if (!text || text.length < 3) return null;
      const raw = text.length > 20000 ? text.slice(0, 20000) : text;
      const t = norm(raw);
      if (STRONG.test(t)) {
        for (const [label, re] of strong) if (re.test(t)) return label;
        return 'forte';
      }
      if (rawHash && RAW_HASH.test(raw)) return '#gta';
      if (paranoid && CTX.test(t)) return 'gta/rockstar';
      const w = t.match(WEAK);
      if (!w) return null;
      // ctxText pode ser uma função: o contexto (texto do card) só é calculado se precisar
      const c = ctxText === undefined ? t : (typeof ctxText === 'function' ? ctxText() : ctxText);
      if (CTX.test(c)) {
        if (ALLOW && (ALLOW.test(t) || ALLOW.test(norm(c.slice(0, 4000))))) return null;
        return w[0] + ' + gta';
      }
      return null;
    }

    return {
      explain,
      isBad: (text, ctxText) => explain(text, ctxText) !== null,
      invalid,
      cfg: {
        commentsMode: s.commentsMode,
        allowSites: s.allowSites,
        allowChannels: s.allowChannels
      }
    };
  }

  return {
    CATALOG, GROUPS, DEFAULT_SETTINGS, HIDE_SELECTORS, COMMENT_SELECTORS,
    normalizeSettings, isActive, compile, norm, toSrc, nameKey, resolveLang, MSG
  };
})();
