// ============================================================
//  NoGTA6 - idiomas da interface (popup e página de configurações)
//  Para adicionar um idioma: copie um bloco de DICT e traduza.
//  Marcação simples nos textos "rich": **negrito** e `código`.
// ============================================================
self.NOGTA_I18N = (() => {
  const DICT = {
    pt: {
      'options.title': 'NoGTA6 · Configurações',
      'app.name': 'NoGTA6',
      'app.tagline': 'anti-spoiler de GTA 6',
      'lang.aria': 'Idioma',
      'lang.auto': 'Automático',
      'btn.leak': 'Vazou algo?',
      'warn.common': 'A palavra "{w}" aparece em páginas comuns (ex.: {ex}). Como palavra forte ela pode bloquear sites inteiros. Adicionar mesmo assim?',
      'test.add': '+ Esconder isso no futuro (palavra forte)',
      'test.added': 'Adicionado às suas palavras fortes.',
      'test.tip': 'Passou, mas era spoiler? Clique abaixo para adicionar o texto como palavra forte.',

      'status.active': 'Ativa',
      'status.off': 'Desligada',
      'status.pausedUntil': 'Pausada até {t}',
      'status.expired': 'Expirou em {d}',
      'saving': 'Salvando…',
      'saved': 'Salvo ✓',

      // popup
      'ext.title': 'Extensão',
      'ext.sub': 'Liga e desliga tudo',
      'gta5.title': 'GTA V / Online',
      'gta5.sub': '#gtav, GTA 5, GTA Online, FiveM',
      'stats.tab': 'escondidos nesta aba',
      'stats.total': 'escondidos no total',
      'list.hosts': 'Sites que mais dispararam',
      'list.words': 'Palavras que mais dispararam',
      'list.empty': 'nada ainda',
      'btn.pause': 'Pausar 1h',
      'btn.resume': 'Retomar',
      'btn.settings': '⚙ Configurar',
      'btn.resetStats': 'Zerar contadores',

      // abas
      'tab.general': 'Geral',
      'tab.words': 'Palavras',
      'tab.allowed': 'Liberados',
      'tab.test': 'Testar',
      'tab.backup': 'Backup',

      // geral
      'state.title': 'Estado',
      'state.on': 'Extensão ativa',
      'state.on.sub': 'Desligada, ela não filtra nada em lugar nenhum.',
      'pause.title': 'Pausar',
      'pause.sub': 'Volta sozinha quando o tempo acabar.',
      'pause.info': 'Pausada até {t}. Nada é filtrado até lá.',
      'pause.1h': 'Pausar 1h',
      'pause.24h': 'Pausar 24h',
      'pause.resume': 'Retomar agora',
      'expire.title': 'Desligar sozinha em',
      'expire.sub': 'Depois dessa data a extensão para de filtrar (ex.: quando você zerar o jogo).',
      'expire.aria': 'Data para desligar',
      'clear': 'Limpar',
      'gta5.card': 'GTA V / GTA Online',
      'gta5.row': 'Esconder também GTA V e GTA Online',
      'gta5.row.sub': '#gtav, GTA 5, GTA Online, GTA RP, FiveM e personagens do 5. Desligado, esse conteúdo passa (GTA 6 continua bloqueado). É o mesmo interruptor do popup.',
      'mode.title': 'Intensidade',
      'mode.hint': 'O quanto a extensão esconde.',
      'mode.normal.t': 'Normal',
      'mode.normal.d': 'Esconde GTA 6 e o que está claramente ligado a ele. Conteúdo de outros GTAs passa, a não ser que fale de trailer, vazamento, mapa etc.',
      'mode.paranoid.t': 'Paranoico',
      'mode.paranoid.d': 'Esconde qualquer coisa que cite GTA ou Rockstar, de qualquer jogo. Mais seguro, mas esconde coisa a mais.',
      'comments.title': 'Comentários e chats',
      'comments.hint': 'YouTube (comentários e chat ao vivo), Reddit e chat da Twitch.',
      'comments.filter.t': 'Filtrar',
      'comments.filter.d': 'Esconde só o comentário ou mensagem que bater nas suas palavras.',
      'comments.hide.t': 'Esconder tudo',
      'comments.hide.d': 'Some a seção de comentários e o chat ao vivo inteiros. É o único jeito de pegar spoiler escrito sem citar GTA.',
      'comments.off.t': 'Não mexer',
      'comments.off.d': 'Comentários e chats ficam como estão.',

      // palavras
      'how.title': 'Como funciona',
      'how.strong': 'Forte',
      'how.strong.t': ': uma única ocorrência já esconde.',
      'how.weak': 'Fraca',
      'how.weak.t': ': só esconde se o mesmo trecho também citar GTA ou Rockstar.',
      'how.click': 'Clique numa palavra padrão para desligá-la; clique de novo para religar.',
      'badge.strong': 'forte',
      'badge.weak': 'fraca',
      'chip.off': 'Desligada. Clique para religar.',
      'chip.on': 'Clique para desligar.',
      'g.nome.t': 'Nome do jogo',
      'g.nome.d': 'GTA 6, GTA VI, GTA6, Grand Theft Auto VI e variações.',
      'g.elenco.t': 'Elenco',
      'g.elenco.d': 'Nomes completos dos personagens (só existem no GTA 6).',
      'g.locais.t': 'Locais',
      'g.locais.d': 'Lugares que só existem no jogo.',
      'g.dupla.t': 'Protagonistas juntos',
      'g.dupla.d': 'Lucia e Jason citados na mesma frase, e Vice City com datas/nomes do jogo.',
      'g.gta5.t': 'GTA V / GTA Online',
      'g.gta5.d': 'GTA 5, GTA V, #gtav, GTA Online, GTA RP, FiveM e personagens do 5. É o interruptor "GTA V" do popup.',
      'g.ambiguos.t': 'Nomes ambíguos',
      'g.ambiguos.d': 'Nomes que também existem fora do jogo (Lucia, Jason, Vice City...).',
      'g.topicos.t': 'Tópicos de spoiler',
      'g.topicos.d': 'Trailer, leak, mapa, final, review, data de lançamento...',
      'ctx.title': 'Contexto (padrão)',
      'ctx.hint': 'Palavras que "ativam" o filtro das palavras fracas.',
      'own.title': 'Suas palavras',
      'own.hint': 'Digite e aperte Enter (ou vírgula). Texto simples ignora acento e maiúscula. Avançado: `/regex/`. Entradas em vermelho são inválidas e não são usadas.',
      'own.strong': 'Esconder sempre (forte)',
      'own.weak': 'Esconder junto de GTA/Rockstar (fraca)',
      'own.ctx': 'Contexto extra',
      'ph.strong': 'ex.: gta 7, grand theft auto online 2',
      'ph.weak': 'ex.: rumor, spoilers',
      'ph.ctx': 'ex.: take two interactive',
      'tag.invalid': 'Entrada inválida: não será usada',
      'tag.remove': 'Remover {v}',

      // liberados
      'allow.channels.title': 'Canais do YouTube liberados',
      'allow.channels.hint': 'Os vídeos desses canais não são escondidos e a página de vídeo deles não é bloqueada. Comentários e sugestões ao lado continuam filtrados. Aceita @handle, ID do canal, nome do canal ou o link do canal.',
      'ph.channels': '@canal, UC..., nome ou link do canal',
      'allow.sites.title': 'Sites liberados',
      'allow.sites.hint': 'A extensão não faz nada nesses sites (inclui subdomínios). Ex.: github.com',
      'ph.sites': 'ex.: github.com',
      'allow.phrases.title': 'Frases liberadas',
      'allow.phrases.hint': 'Desarmam só as palavras fracas. A lista forte continua valendo. Ex.: `rockstar games` libera notícias gerais da empresa (trailer, mapa e afins junto de "Rockstar" deixam de bloquear), mas "GTA 6" continua bloqueado. Para liberar GTA V e GTA Online, use o interruptor na aba Geral.',
      'ph.phrases': 'ex.: rockstar games',

      // testar
      'test.title': 'Testar um texto',
      'test.hint': 'Cole um título, comentário ou link e veja se seria escondido com as configurações atuais. O teste ignora os sites e canais liberados.',
      'test.ph': 'Ex.: Novo trailer do GTA 6 vazou',
      'test.empty': 'Escreva algo acima para testar.',
      'test.block': '🚫 Seria escondido. Motivo: {why}',
      'test.pass': '✅ Passaria.',
      'recent.title': 'Últimos bloqueios',
      'recent.hint': 'O que foi escondido por último e por quê. Se aparecer um canal em que você confia, clique em "Liberar" para colocá-lo na lista. Ficam salvos só o site, o motivo e o canal, nunca o conteúdo da página.',
      'recent.empty': 'Nada escondido ainda.',
      'recent.allow': 'Liberar {c}',
      'recent.allowed': 'Liberado ✓',
      'recent.noChannel': 'canal não detectado',
      'recent.clear': 'Limpar histórico',

      // backup
      'bk.title': 'Backup das configurações',
      'bk.hint': 'Leve suas listas para outro navegador ou computador.',
      'bk.export': '⬇ Exportar',
      'bk.import': '⬆ Importar',
      'bk.exported': 'Configurações exportadas.',
      'bk.imported': 'Configurações importadas.',
      'bk.invalid': 'Arquivo inválido.',
      'bk.danger': 'Zona de perigo',
      'bk.reset': 'Restaurar configurações padrão',
      'bk.resetStats': 'Zerar contadores',
      'bk.confirmReset': 'Restaurar tudo para o padrão? Suas palavras e listas liberadas serão apagadas.',
      'bk.confirmStats': 'Zerar os contadores?',
      'bk.resetDone': 'Configurações restauradas.',
      'bk.statsDone': 'Contadores zerados.'
    },

    en: {
      'options.title': 'NoGTA6 · Settings',
      'app.name': 'NoGTA6',
      'app.tagline': 'GTA 6 spoiler blocker',
      'lang.aria': 'Language',
      'lang.auto': 'Automatic',
      'btn.leak': 'Something leaked?',
      'warn.common': 'The word "{w}" appears on ordinary pages (e.g. {ex}). As a strong word it can block entire sites. Add it anyway?',
      'test.add': '+ Hide this in the future (strong word)',
      'test.added': 'Added to your strong words.',
      'test.tip': 'It passed but it was a spoiler? Click below to add the text as a strong word.',

      'status.active': 'Active',
      'status.off': 'Off',
      'status.pausedUntil': 'Paused until {t}',
      'status.expired': 'Expired on {d}',
      'saving': 'Saving…',
      'saved': 'Saved ✓',

      'ext.title': 'Extension',
      'ext.sub': 'Turns everything on or off',
      'gta5.title': 'GTA V / Online',
      'gta5.sub': '#gtav, GTA 5, GTA Online, FiveM',
      'stats.tab': 'hidden on this tab',
      'stats.total': 'hidden in total',
      'list.hosts': 'Top sites',
      'list.words': 'Top triggers',
      'list.empty': 'nothing yet',
      'btn.pause': 'Pause 1h',
      'btn.resume': 'Resume',
      'btn.settings': '⚙ Settings',
      'btn.resetStats': 'Reset counters',

      'tab.general': 'General',
      'tab.words': 'Words',
      'tab.allowed': 'Allowed',
      'tab.test': 'Test',
      'tab.backup': 'Backup',

      'state.title': 'Status',
      'state.on': 'Extension on',
      'state.on.sub': 'When off, it filters nothing anywhere.',
      'pause.title': 'Pause',
      'pause.sub': 'Resumes by itself when the time is up.',
      'pause.info': 'Paused until {t}. Nothing is filtered until then.',
      'pause.1h': 'Pause 1h',
      'pause.24h': 'Pause 24h',
      'pause.resume': 'Resume now',
      'expire.title': 'Turn off automatically on',
      'expire.sub': 'After this date the extension stops filtering (e.g. once you have finished the game).',
      'expire.aria': 'Turn-off date',
      'clear': 'Clear',
      'gta5.card': 'GTA V / GTA Online',
      'gta5.row': 'Also hide GTA V and GTA Online',
      'gta5.row.sub': '#gtav, GTA 5, GTA Online, GTA RP, FiveM and GTA V characters. When off, this content gets through (GTA 6 stays blocked). Same switch as in the popup.',
      'mode.title': 'Intensity',
      'mode.hint': 'How much the extension hides.',
      'mode.normal.t': 'Normal',
      'mode.normal.d': 'Hides GTA 6 and anything clearly tied to it. Content about other GTAs gets through, unless it is about trailers, leaks, maps, etc.',
      'mode.paranoid.t': 'Paranoid',
      'mode.paranoid.d': 'Hides anything that mentions GTA or Rockstar, from any game. Safer, but hides extra stuff.',
      'comments.title': 'Comments and chats',
      'comments.hint': 'YouTube (comments and live chat), Reddit and Twitch chat.',
      'comments.filter.t': 'Filter',
      'comments.filter.d': 'Hides only the comment or message that matches your words.',
      'comments.hide.t': 'Hide everything',
      'comments.hide.d': 'Hides the whole comments section and live chat. The only way to catch spoilers written without mentioning GTA.',
      'comments.off.t': 'Leave alone',
      'comments.off.d': 'Comments and chats are left as they are.',

      'how.title': 'How it works',
      'how.strong': 'Strong',
      'how.strong.t': ': a single match hides it.',
      'how.weak': 'Weak',
      'how.weak.t': ': only hides if the same snippet also mentions GTA or Rockstar.',
      'how.click': 'Click a default word to turn it off; click again to turn it back on.',
      'badge.strong': 'strong',
      'badge.weak': 'weak',
      'chip.off': 'Off. Click to turn it back on.',
      'chip.on': 'Click to turn it off.',
      'g.nome.t': 'Game name',
      'g.nome.d': 'GTA 6, GTA VI, GTA6, Grand Theft Auto VI and variations.',
      'g.elenco.t': 'Cast',
      'g.elenco.d': 'Full character names (they only exist in GTA 6).',
      'g.locais.t': 'Places',
      'g.locais.d': 'Places that only exist in the game.',
      'g.dupla.t': 'Protagonists together',
      'g.dupla.d': 'Lucia and Jason mentioned in the same sentence, and Vice City with the game\'s dates/names.',
      'g.gta5.t': 'GTA V / GTA Online',
      'g.gta5.d': 'GTA 5, GTA V, #gtav, GTA Online, GTA RP, FiveM and GTA V characters. This is the "GTA V" switch in the popup.',
      'g.ambiguos.t': 'Ambiguous names',
      'g.ambiguos.d': 'Names that also exist outside the game (Lucia, Jason, Vice City...).',
      'g.topicos.t': 'Spoiler topics',
      'g.topicos.d': 'Trailer, leak, map, ending, review, release date...',
      'ctx.title': 'Context (default)',
      'ctx.hint': 'Words that "activate" the weak-word filter.',
      'own.title': 'Your words',
      'own.hint': 'Type and press Enter (or comma). Plain text ignores accents and case. Advanced: `/regex/`. Red entries are invalid and are not used.',
      'own.strong': 'Always hide (strong)',
      'own.weak': 'Hide alongside GTA/Rockstar (weak)',
      'own.ctx': 'Extra context',
      'ph.strong': 'e.g. gta 7, grand theft auto online 2',
      'ph.weak': 'e.g. rumor, spoilers',
      'ph.ctx': 'e.g. take two interactive',
      'tag.invalid': 'Invalid entry: it will not be used',
      'tag.remove': 'Remove {v}',

      'allow.channels.title': 'Allowed YouTube channels',
      'allow.channels.hint': 'Videos from these channels are not hidden and their video pages are not blocked. Comments and side suggestions are still filtered. Accepts @handle, channel ID, channel name or the channel link.',
      'ph.channels': '@channel, UC..., name or channel link',
      'allow.sites.title': 'Allowed sites',
      'allow.sites.hint': 'The extension does nothing on these sites (subdomains included). E.g. github.com',
      'ph.sites': 'e.g. github.com',
      'allow.phrases.title': 'Allowed phrases',
      'allow.phrases.hint': 'They only disarm the weak words. The strong list still applies. E.g. `rockstar games` allows general company news (trailer, map and the like next to "Rockstar" stop being blocked), but "GTA 6" stays blocked. To allow GTA V and GTA Online, use the switch in the General tab.',
      'ph.phrases': 'e.g. rockstar games',

      'test.title': 'Test a text',
      'test.hint': 'Paste a title, comment or link and see whether it would be hidden with the current settings. The test ignores allowed sites and channels.',
      'test.ph': 'E.g. New GTA 6 trailer leaked',
      'test.empty': 'Type something above to test.',
      'test.block': '🚫 Would be hidden. Reason: {why}',
      'test.pass': '✅ Would pass.',
      'recent.title': 'Recent blocks',
      'recent.hint': 'What was hidden most recently and why. If a channel you trust shows up, click "Allow" to add it to the list. Only the site, the reason and the channel are stored, never the page content.',
      'recent.empty': 'Nothing hidden yet.',
      'recent.allow': 'Allow {c}',
      'recent.allowed': 'Allowed ✓',
      'recent.noChannel': 'channel not detected',
      'recent.clear': 'Clear history',

      'bk.title': 'Settings backup',
      'bk.hint': 'Take your lists to another browser or computer.',
      'bk.export': '⬇ Export',
      'bk.import': '⬆ Import',
      'bk.exported': 'Settings exported.',
      'bk.imported': 'Settings imported.',
      'bk.invalid': 'Invalid file.',
      'bk.danger': 'Danger zone',
      'bk.reset': 'Restore default settings',
      'bk.resetStats': 'Reset counters',
      'bk.confirmReset': 'Restore everything to the defaults? Your words and allowed lists will be erased.',
      'bk.confirmStats': 'Reset the counters?',
      'bk.resetDone': 'Settings restored.',
      'bk.statsDone': 'Counters reset.'
    }
  };

  // nomes das palavras padrão (em português) mostrados em inglês; a chave interna não muda
  const LABEL_EN = {
    'análise': 'analysis', 'lançamento': 'launch', 'pré-venda': 'pre-order', 'adiado': 'delayed',
    'data': 'date', 'mapa': 'map', 'história': 'story', 'final': 'ending', 'campanha': 'campaign',
    'missões': 'missions', 'personagens': 'characters', 'protagonistas': 'protagonists',
    'impressões': 'impressions', 'nota': 'score', 'primeiras horas': 'first hours',
    'comparação': 'comparison', 'gráficos': 'graphics', 'rumores': 'rumors',
    'vazamento': 'leak (pt)', 'detonado': 'walkthrough (pt)', 'zerado': 'beaten (pt)'
  };

  let lang = 'pt';

  function setLang(l) {
    lang = l === 'en' ? 'en' : 'pt';
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  }
  const getLang = () => lang;

  function t(key, vars) {
    let s = DICT[lang][key];
    if (s === undefined) s = DICT.pt[key];
    if (s === undefined) return key;
    if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
    return s;
  }

  // **negrito** e `código`, montados com DOM (sem innerHTML)
  function rich(el, s) {
    el.textContent = '';
    for (const part of s.split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
      if (!part) continue;
      if (part.startsWith('**')) {
        const b = document.createElement('b');
        b.textContent = part.slice(2, -2);
        el.append(b);
      } else if (part.startsWith('`')) {
        const c = document.createElement('code');
        c.textContent = part.slice(1, -1);
        el.append(c);
      } else {
        el.append(document.createTextNode(part));
      }
    }
  }

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    root.querySelectorAll('[data-i18n-rich]').forEach(e => rich(e, t(e.dataset.i18nRich)));
    root.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
    root.querySelectorAll('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); });
    const tk = document.documentElement.dataset.i18nTitle;
    if (tk) document.title = t(tk);
  }

  const locale = () => (lang === 'en' ? 'en-US' : 'pt-BR');
  const labelOf = label => (lang === 'en' && LABEL_EN[label]) || label;
  const fmtTime = ts => new Date(ts).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const fmtDate = d => {
    const [y, m, dd] = d.split('-').map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString(locale());
  };

  return { t, apply, setLang, getLang, labelOf, fmtTime, fmtDate, DICT };
})();
