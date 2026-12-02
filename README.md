> ⚠️ **AVISO / NOTICE**
> 🇧🇷 **Este projeto foi desenvolvido com o auxílio de Inteligência Artificial (Claude, da Anthropic).** Pode conter erros: revise o código e use por sua conta e risco.
> 🇺🇸 **This project was developed with the help of Artificial Intelligence (Claude, by Anthropic).** It may contain mistakes: review the code and use it at your own risk.

<p align="center">
  <img src="extension/icons/icon128.png" width="110" alt="NoGTA6 logo">
</p>

<h1 align="center">NoGTA6</h1>

<p align="center">
  <b>Anti-spoiler de GTA 6 para o navegador.</b><br>
  <b>GTA 6 spoiler blocker for your browser.</b>
</p>

<p align="center">
  <img src="docs/screenshot-popup-pt.png" width="28%" alt="Popup">
  <img src="docs/screenshot-options-pt.png" width="68%" alt="Configurações">
</p>

[🇧🇷 Português](#-português) · [🇺🇸 English](#-english)

---

# 🇧🇷 Português

## O que é

O **NoGTA6** é uma extensão para navegadores baseados em Chromium (Chrome, Edge, Brave, Opera...) que esconde tudo o que é sobre **GTA 6** nos sites que você visita: vídeos, posts, resultados de busca, comentários e chats. É para quem quer jogar sem tomar spoiler de trailer, vazamento, mapa ou história.

Tudo roda **dentro do navegador, sem internet e sem servidor**. A extensão não envia nada para lugar nenhum.

### Principais recursos

- **Esconde e cobre o conteúdo:** vídeos, posts, cards e resultados que citam o jogo somem da página. Em feeds de tela cheia (TikTok, Shorts, Reels) o item é coberto com um aviso, para o "próximo vídeo" continuar funcionando.
- **Bloqueia páginas inteiras** quando a URL ou o título são sobre o jogo.
- **Funciona em qualquer site**, com cuidado extra com YouTube, TikTok, Instagram, X/Twitter, Reddit, Twitch e Kick.
- **Comentários e chats:** filtra só o comentário com spoiler, esconde a seção inteira ou deixa como está (YouTube, Reddit e chat da Twitch).
- **Duas intensidades:** *Normal* (GTA 6 e o que está claramente ligado a ele) e *Paranóico* (qualquer menção a GTA ou Rockstar).
- **Interruptor de GTA V / Online** (#gtav, GTA 5, GTA Online, GTA RP, FiveM) separado, para você escolher se isso também some.
- **Listas liberadas:** sites, canais do YouTube e frases que a extensão deve deixar em paz.
- **Suas próprias palavras:** palavras fortes, fracas e de contexto, com suporte a regex avançada (entre `/barras/`).
- **Aba Testar:** cole um título, comentário ou link e veja se seria escondido e por quê. Se um spoiler passou, adicione como palavra forte com um clique.
- **Pausar** por 1h ou 24h, e **desligar sozinha** numa data (por exemplo, quando você zerar o jogo).
- **Contadores** de quantos itens foram escondidos, por aba e no total.
- **Backup:** exporte e importe suas configurações para outro navegador ou computador.
- **Português e inglês**, com troca automática pelo idioma do navegador.

## Instalação

A extensão ainda não está em loja, então ela é instalada em modo desenvolvedor (leva 1 minuto):

1. Baixe o código: botão verde **Code → Download ZIP** nesta página (ou o `.zip` da aba **Releases**, se houver) e extraia.
2. Abra `chrome://extensions` (no Edge: `edge://extensions`).
3. Ligue **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e escolha a pasta **`extension`** (a que tem o arquivo `manifest.json`).
5. Fixe o ícone na barra do navegador para abrir o popup rápido.

> Para atualizar, baixe o código novo, substitua a pasta e clique em **⟳ Recarregar** no card da extensão em `chrome://extensions`.

## Como usar

**Popup (clique no ícone):** liga/desliga a extensão, liga/desliga o filtro de GTA V, mostra quantos itens foram escondidos, os sites e palavras que mais dispararam, e tem os botões **Pausar 1h**, **Configurar** e **Vazou algo?** (abre a aba Testar).

**Página de configurações:**

| Aba | Para que serve |
|---|---|
| **Geral** | Liga/desliga, pausa, data para desligar sozinha, GTA V, intensidade e modo dos comentários. |
| **Palavras** | Liga/desliga grupos e palavras da lista padrão e adiciona as suas. |
| **Liberados** | Sites, canais do YouTube e frases que não devem ser filtrados. |
| **Testar** | Testa um texto com as configurações atuais. |
| **Backup** | Exporta/importa as configurações e restaura o padrão. |

### Palavras fortes, fracas e de contexto

- **Forte:** sempre esconde (ex.: `GTA 6`, `GTA VI`, nomes do elenco).
- **Fraca:** só esconde quando o texto em volta também fala de GTA, Rockstar ou Take-Two (ex.: `trailer`, `mapa`, `leak`).
- **Contexto:** as palavras que "ativam" as fracas.

Os textos são comparados sem acento, sem maiúsculas e sem pontuação. Para uma regra avançada, escreva a regex entre barras, por exemplo `/gta ?7/`.

## Privacidade

- **Sem internet:** o código não faz nenhuma requisição de rede.
- **Sem histórico:** os contadores guardam só o domínio do site e o nome da palavra da lista que disparou, nunca o conteúdo da página.
- **Tudo local:** as configurações ficam no `chrome.storage.local` do seu navegador.
- **Permissões:** `storage` (salvar configurações) e `alarms` (voltar da pausa e atualizar o selo). O filtro roda em todas as páginas porque precisa ler o texto delas.

## Limitações

- Funciona em navegadores de computador baseados em Chromium. Não há versão para celular.
- Lê **texto** (títulos, legendas, descrições, comentários, links). Spoiler dentro de imagem ou do áudio do vídeo não é detectado.
- Pode esconder coisas a mais (falso positivo). Use a lista **Liberados** e o modo *Normal* para reduzir isso.

## Estrutura do repositório

```text
extension/     a extensão (é esta pasta que você carrega no navegador)
  manifest.json, content.js, background.js, popup.*, options.*, ui.css
  words.js     listas de palavras e o detector
  i18n.js      textos da interface em português e inglês
  _locales/    nome e descrição da extensão (en, pt_BR)
tests/         testes do detector e dos textos
docs/          imagens do README
```

## Desenvolvimento

Precisa só do [Node.js](https://nodejs.org) 18+ (para os testes; a extensão em si não tem dependências nem build).

```bash
node --test                              # roda os testes
node tests/gen_cases.js > tests/cases.tsv   # regera os casos, depois de mudar as listas de propósito
```

- **Adicionar ou mudar palavras padrão:** edite `CATALOG` em `extension/words.js`, regere os casos e confira o diff do `tests/cases.tsv`.
- **Adicionar um idioma:** copie um bloco de `DICT` em `extension/i18n.js` e traduza (o teste avisa se faltar alguma chave).
- O workflow em `.github/workflows/ci.yml` roda os testes a cada push e anexa o `.zip` da extensão em cada Release.

---

# 🇺🇸 English

## What it is

**NoGTA6** is an extension for Chromium-based browsers (Chrome, Edge, Brave, Opera...) that hides everything about **GTA 6** on the sites you visit: videos, posts, search results, comments and chats. It is for people who want to play the game without being spoiled by trailers, leaks, maps or story.

Everything runs **inside the browser, with no internet and no server**. The extension sends nothing anywhere.

### Features

- **Hides and covers content:** videos, posts, cards and results that mention the game disappear from the page. On full-screen feeds (TikTok, Shorts, Reels) the item is covered with a notice so the site's "next video" keeps working.
- **Blocks whole pages** when the URL or the title is about the game.
- **Works on any site**, with extra care for YouTube, TikTok, Instagram, X/Twitter, Reddit, Twitch and Kick.
- **Comments and chats:** filter only the spoiler comment, hide the whole section, or leave it alone (YouTube, Reddit and Twitch chat).
- **Two intensities:** *Normal* (GTA 6 and anything clearly tied to it) and *Paranoid* (any mention of GTA or Rockstar).
- **A separate GTA V / Online switch** (#gtav, GTA 5, GTA Online, GTA RP, FiveM), so you choose whether those get hidden too.
- **Allowed lists:** sites, YouTube channels and phrases the extension should leave alone.
- **Your own words:** strong, weak and context words, with advanced regex support (between `/slashes/`).
- **Test tab:** paste a title, comment or link and see whether it would be hidden and why. If a spoiler got through, add it as a strong word in one click.
- **Pause** for 1h or 24h, and **turn off automatically** on a date (for example, once you have finished the game).
- **Counters** for how many items were hidden, per tab and in total.
- **Backup:** export and import your settings to another browser or computer.
- **Portuguese and English**, picked automatically from your browser language.

## Installation

The extension is not in a store yet, so you install it in developer mode (takes 1 minute):

1. Download the code: green **Code → Download ZIP** button on this page (or the `.zip` from the **Releases** tab, if there is one) and extract it.
2. Open `chrome://extensions` (on Edge: `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the **`extension`** folder (the one that contains `manifest.json`).
5. Pin the icon to the toolbar to open the quick popup.

> To update, download the new code, replace the folder and click **⟳ Reload** on the extension's card in `chrome://extensions`.

## How to use

**Popup (click the icon):** turns the extension on/off, turns the GTA V filter on/off, shows how many items were hidden, the top sites and triggers, and has the **Pause 1h**, **Settings** and **Something leaked?** buttons (opens the Test tab).

**Settings page:**

| Tab | What it is for |
|---|---|
| **General** | On/off, pause, auto turn-off date, GTA V, intensity and comments mode. |
| **Words** | Turn groups and words of the default list on/off, and add your own. |
| **Allowed** | Sites, YouTube channels and phrases that must not be filtered. |
| **Test** | Test a text with the current settings. |
| **Backup** | Export/import settings and restore the defaults. |

### Strong, weak and context words

- **Strong:** always hides (e.g. `GTA 6`, `GTA VI`, cast names).
- **Weak:** only hides when the surrounding text also talks about GTA, Rockstar or Take-Two (e.g. `trailer`, `map`, `leak`).
- **Context:** the words that "arm" the weak ones.

Text is compared without accents, capitals or punctuation. For an advanced rule, write the regex between slashes, for example `/gta ?7/`.

## Privacy

- **No internet:** the code makes no network requests.
- **No history:** the counters keep only the site's domain and the name of the list word that fired, never the page content.
- **All local:** settings live in your browser's `chrome.storage.local`.
- **Permissions:** `storage` (save settings) and `alarms` (end a pause and refresh the badge). The filter runs on every page because it needs to read their text.

## Limitations

- Works on desktop Chromium-based browsers. There is no mobile version.
- It reads **text** (titles, captions, descriptions, comments, links). A spoiler inside an image or in the video's audio is not detected.
- It can hide too much (false positives). Use the **Allowed** lists and *Normal* mode to reduce that.

## Repository layout

```text
extension/     the extension (this is the folder you load in the browser)
  manifest.json, content.js, background.js, popup.*, options.*, ui.css
  words.js     word lists and the detector
  i18n.js      interface texts in Portuguese and English
  _locales/    extension name and description (en, pt_BR)
tests/         tests for the detector and the texts
docs/          README images
```

## Development

You only need [Node.js](https://nodejs.org) 18+ (for the tests; the extension itself has no dependencies and no build step).

```bash
node --test                                # run the tests
node tests/gen_cases.js > tests/cases.tsv  # regenerate the cases, after changing the lists on purpose
```

- **Add or change default words:** edit `CATALOG` in `extension/words.js`, regenerate the cases and review the `tests/cases.tsv` diff.
- **Add a language:** copy a block of `DICT` in `extension/i18n.js` and translate it (the test warns you if a key is missing).
- The workflow in `.github/workflows/ci.yml` runs the tests on every push and attaches the extension `.zip` to each Release.
