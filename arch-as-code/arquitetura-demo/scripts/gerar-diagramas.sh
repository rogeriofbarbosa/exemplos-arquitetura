#!/usr/bin/env bash
# Regenera as IMAGENS dos diagramas, que o DDA mostra quando lido direto no GitHub. O que sai daqui é
# saída de build e nunca se edita à mão: C4 exportado do modelo LikeC4 (modelo/*.c4) em PNG;
# ArchiMate renderizado dos .puml.
#
# No site publicado, as imagens C4 não são usadas: cada `diagramas/c4/<visão>.png` do DDA vira a
# visão interativa correspondente. Rode este script sempre que mudar o modelo, para o GitHub mostrar
# o mesmo que o site.
#
# Uso: scripts/gerar-diagramas.sh
# Requer: Node (o LikeC4 vem de site/node_modules: `cd site && npm ci`), plantuml, dot (graphviz).
# Na primeira vez, o LikeC4 pede o navegador do Playwright; o script o instala se faltar.
set -euo pipefail

AQUI="$(cd "$(dirname "$0")" && pwd)"
DADOS="$(cd "$AQUI/.." && pwd)"
SITE="$(cd "$DADOS/../../site" && pwd)"
LIKEC4="$SITE/node_modules/.bin/likec4"
C4="$DADOS/dda/diagramas/c4"
ARCHI="$DADOS/dda/diagramas/archimate"

[ -x "$LIKEC4" ] || { echo "falta o LikeC4: rode 'npm ci' em site/" >&2; exit 2; }
for f in plantuml dot; do command -v "$f" >/dev/null || { echo "falta $f no PATH" >&2; exit 2; }; done

echo "▸ validar o modelo"
(cd "$DADOS/modelo" && "$LIKEC4" validate .)

echo "▸ C4: modelo → dda/diagramas/c4/*.png"
rm -rf "$C4"; mkdir -p "$C4"
if ! (cd "$DADOS/modelo" && "$LIKEC4" export png --flat -o "$C4" .); then
  echo "▸ instalando o navegador do Playwright na versão que o LikeC4 usa e tentando de novo"
  node "$SITE/node_modules/playwright-core/cli.js" install chromium-headless-shell
  (cd "$DADOS/modelo" && "$LIKEC4" export png --flat -o "$C4" .)
fi

echo "▸ ArchiMate → dda/diagramas/archimate"
mkdir -p "$ARCHI"; rm -f "$ARCHI"/*.svg
plantuml -nometadata -tsvg -o "$ARCHI" "$DADOS"/archimate/*.puml

ls -1 "$C4"/*.png "$ARCHI"/*.svg | sed "s|$DADOS/||"
