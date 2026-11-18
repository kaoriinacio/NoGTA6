# NoGTA6 Mobile (Android)

Lê o texto visível na tela, em qualquer app (TikTok, X, Instagram, YouTube, navegador...), e quando achar algo
sobre GTA 6 cobre a tela e pula o vídeo/post. Usa as mesmas listas de palavras da extensão do Chrome.

Não tem permissão de internet: nada sai do celular e nada é guardado, só um contador.

## Como gerar o APK (sem instalar nada no PC)
1. Crie um repositório no GitHub (pode ser privado) e envie o conteúdo desta pasta.
2. Abra a aba **Actions**. O build roda sozinho no push (ou clique em *Build APK > Run workflow*).
3. Quando terminar (uns 3 min), abra a execução e baixe o artefato **NoGTA6-apk**. Dentro está o `app-debug.apk`.
4. Passe o APK para o celular e instale (permita "instalar apps desconhecidos" para o app que abrir o arquivo).

Alternativa: abrir a pasta no Android Studio e usar *Build > Build APK*.

## Ativar
1. Abra o app **NoGTA6** e toque em *Abrir configurações de acessibilidade*.
2. Em *Apps instalados* (ou *Serviços*), ligue **NoGTA6**.
3. Se estiver cinza (Android 13+): Configurações > Apps > NoGTA6 > menu ⋮ > *Permitir configurações restritas*, e volte.

## Atualizar as palavras
As listas ficam em `Words.java`, gerado da extensão:
`node tools/gen_words.js ../nogta6/words.js > app/src/main/java/com/henrick/nogta6/Words.java`

## Limites
- Só lê texto (legendas, títulos, descrições, comentários). Vídeo sem nenhum texto na tela passa.
- Apps que desenham o texto sem acessibilidade (alguns jogos, vídeos com texto dentro da imagem) não são lidos.
- "Cobrir e pular" faz um gesto de deslizar pra cima. Se a tela com GTA não for um feed, ele só rola a tela.
- Não funciona em iPhone.
