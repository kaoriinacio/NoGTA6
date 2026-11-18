package com.henrick.nogta6;

// GERADO por tools/gen_words.js a partir de words.js. Não edite à mão.
final class Words {
  private Words() {}

  // {grupo, rótulo, regex}
  static final String[][] STRONG = {
    {"nome", "gta 6", "\\bg ?t ?a ?(?:6|vi|06|seis)\\b"},
    {"nome", "grand theft auto 6", "\\bgrand theft auto ?(?:6|vi|06|seis)\\b"},
    {"nome", "#gta", "\\b(?:tag|tags|hashtag|hashtags) (?:gta|grand theft auto)\\b"},
    {"elenco", "lucia caminos", "\\blucia caminos\\b"},
    {"elenco", "jason duval", "\\bjason duval\\b"},
    {"elenco", "cal hampton", "\\bcal hampton\\b"},
    {"elenco", "boobie ike", "\\bboobie ike\\b"},
    {"elenco", "dre quan priest", "\\bdre ?quan priest\\b"},
    {"elenco", "real dimez", "\\breal dimez\\b"},
    {"elenco", "raul bautista", "\\braul bautista\\b"},
    {"elenco", "brian heder", "\\bbrian heder\\b"},
    {"locais", "leonida", "\\bleonida\\b"},
    {"locais", "port gellhorn", "\\bport gellhorn\\b"},
    {"locais", "grassrivers", "\\bgrassrivers?\\b"},
    {"locais", "kalaga", "\\bkalaga\\b"},
    {"dupla", "lucia + jason", "\\blucia\\b.{0,40}\\bjason\\b"},
    {"dupla", "lucia + jason", "\\bjason\\b.{0,40}\\blucia\\b"},
    {"dupla", "vice city 2026", "\\bvice city\\b.{0,60}\\b(?:lucia|jason|leonida|2025|2026)\\b"},
    {"gta5", "gta 5", "\\bg ?t ?a ?(?:v|5|05|cinco)\\b"},
    {"gta5", "grand theft auto 5", "\\bgrand theft auto ?(?:v|5)\\b"},
    {"gta5", "gta online", "\\bg ?t ?a ?online\\b"},
    {"gta5", "gta rp", "\\bg ?t ?a ?rp\\b"},
    {"gta5", "fivem", "\\bfivem\\b"},
    {"gta5", "trevor philips", "\\btrevor philips\\b"},
    {"gta5", "michael de santa", "\\bmichael de santa\\b"},
    {"gta5", "franklin clinton", "\\bfranklin clinton\\b"}
  };

  static final String[][] WEAK = {
    {"ambiguos", "lucia", "lucia"},
    {"ambiguos", "jason", "jason"},
    {"ambiguos", "vice city", "vice city"},
    {"ambiguos", "vice beach", "vice beach"},
    {"ambiguos", "ambrosia", "ambrosia"},
    {"topicos", "trailer", "trailers?"},
    {"topicos", "teaser", "teasers?"},
    {"topicos", "leak", "leaks?|leaked|leaker"},
    {"topicos", "vazamento", "vaza\\w*|vazamentos?"},
    {"topicos", "spoiler", "spoilers?"},
    {"topicos", "walkthrough", "walkthroughs?"},
    {"topicos", "gameplay", "gameplay"},
    {"topicos", "review", "reviews?"},
    {"topicos", "análise", "analises?"},
    {"topicos", "detonado", "detonado"},
    {"topicos", "zerado", "zerado|zerei"},
    {"topicos", "lançamento", "lancamentos?"},
    {"topicos", "release", "releases?"},
    {"topicos", "preload", "preloads?|pre ?loads?"},
    {"topicos", "pré-venda", "pre ?orders?|pre ?vendas?"},
    {"topicos", "adiado", "adiado|delay\\w*"},
    {"topicos", "data", "data|date"},
    {"topicos", "mapa", "mapa|map"},
    {"topicos", "história", "story|historia"},
    {"topicos", "final", "ending|final|finais"},
    {"topicos", "campanha", "campanha|campaign"},
    {"topicos", "missões", "missao|missoes|missions?"},
    {"topicos", "personagens", "personagens|characters?"},
    {"topicos", "protagonistas", "protagonistas?"},
    {"topicos", "easter egg", "easter eggs?"},
    {"topicos", "impressões", "impressoes|impressions"},
    {"topicos", "metacritic", "metacritic"},
    {"topicos", "nota", "nota"},
    {"topicos", "dlc", "dlcs?"},
    {"topicos", "patch", "patch"},
    {"topicos", "primeiras horas", "primeiras horas|first hours"},
    {"topicos", "preview", "preview"},
    {"topicos", "comparação", "comparacao|comparison"},
    {"topicos", "gráficos", "graficos|graphics"},
    {"topicos", "rumores", "rumou?rs?|rumores?"}
  };

  static final String[] CONTEXT = {
    "gta",
    "g\\.t\\.a",
    "grand theft auto",
    "rockstar",
    "take.?two"
  };
}
