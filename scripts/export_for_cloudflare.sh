#!/usr/bin/env bash
#
# Costruisce export/: la cartella che Cloudflare Pages pubblica. Dentro ci va
# solo quello che il sito serve, niente di cio' che serve a svilupparlo.
#
# Uso: bash scripts/export_for_cloudflare.sh [cartella]   (default: export/)
#
# 1. Lista di inclusione: si parte dai file tracciati da git e si tiene solo
#    cio' che corrisponde a INCLUDI. Per pubblicare una cartella nuova bisogna
#    nominarla qui.
# 2. Copia pura: sitemap e dati strutturati si aggiornano prima, con
#    `npm run freshness`.
# 3. esbuild a versione fissata dal lockfile. Se manca, la build si ferma.
#
# Due trasformazioni. I dataset: le domande disattivate (active: false)
# restano nel repo come archivio ma non vengono spedite, perche' nessuna pagina
# le mostra. Il loader le scarta comunque; qui semplicemente non viaggiano.
# Le pagine: CSS e JS locali prendono ?v=<APP_VERSION> (scripts/versiona_asset.js).
#
# Dopo la copia, scripts/check_export.js verifica che export/ sia completo e
# pulito: se manca un file che il sito usa, o se c'e' qualcosa di interno,
# l'export fallisce invece di pubblicare un sito rotto.

set -euo pipefail

BASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DST_INPUT="${1:-export}"
if [[ "$DST_INPUT" = /* ]]; then DST="$DST_INPUT"; else DST="$BASE_DIR/$DST_INPUT"; fi
DST="${DST%/}"

# Cosa il sito pubblica. Un'espressione per riga, confrontata con i percorsi di
# `git ls-files`. Nella radice: pagine, stili, script del sito, e i file che
# Cloudflare e i browser cercano per nome.
INCLUDI=(
  '^[^/]+\.html$'
  '^[^/]+\.css$'
  '^[^/]+\.js$'
  '^(_headers|_redirects|manifest\.json|robots\.txt|sitemap\.xml|llms\.txt|favicon\.svg|favicon\.ico|[0-9a-f]{32}\.txt)$'
  '^js/'
  '^json/[^/]+\.json$'
  '^json/[^/]+/(c[1-5]|bonus)\.json$'
  '^assets/'
  '^icons/'
  '^screenshots/'
  '^italia-interattiva/'
  '^piemonte-interattivo/'
  '^cellula-umana/'
  '^fiume-dalla-montagna-al-mare/'
  '^colosseo/'
  '^il-fiore/'
  '^tour-eiffel/'
  '^everest/'
  '^maple-farm/'
  '^piramide-di-cheope/'
)

cd "$BASE_DIR"

filtro="$(IFS='|'; echo "${INCLUDI[*]}")"
elenco="$(mktemp)"
trap 'rm -f "$elenco"' EXIT

git ls-files | grep -E "$filtro" > "$elenco"

echo "[INFO] $(wc -l < "$elenco" | tr -d ' ') file da pubblicare (su $(git ls-files | wc -l | tr -d ' ') tracciati)"

rm -rf "$DST"
mkdir -p "$DST"
# tar invece di rsync: c'e' ovunque, sul Mac come nell'immagine di build di
# Cloudflare, dove rsync non e' garantito.
# COPYFILE_DISABLE: sul Mac tar aggiungerebbe file "._*" con gli attributi estesi.
COPYFILE_DISABLE=1 tar -cf - -T "$elenco" | tar -xf - -C "$DST"

echo "[INFO] Dataset: tolgo le domande disattivate"
python3 - "$DST/json" <<'PY'
import json, pathlib, sys
cartella = pathlib.Path(sys.argv[1])
for f in sorted(cartella.glob('*.json')):
    dati = json.loads(f.read_text(encoding='utf-8'))
    if not isinstance(dati, dict) or not isinstance(dati.get('questions'), list):
        continue  # index.json, changelog.json: non sono banche di domande
    prima = len(dati['questions'])
    dati['questions'] = [q for q in dati['questions'] if q.get('active') is not False]
    f.write_text(json.dumps(dati, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    tolte = prima - len(dati['questions'])
    if tolte:
        print(f'  {f.name}: {tolte} disattivate tolte, {len(dati["questions"])} restano')
PY

ESBUILD="$BASE_DIR/node_modules/.bin/esbuild"
if [[ ! -x "$ESBUILD" ]]; then
  echo "[ERROR] esbuild non installato: esegui npm ci (e' fissato in package.json)" >&2
  exit 1
fi
echo "[INFO] Minifico JS e CSS con esbuild $("$ESBUILD" --version)"
# Si minificano le copie in export/, mai i sorgenti: il repo resta leggibile.
minificati="$(mktemp -d)"
trap 'rm -f "$elenco"; rm -rf "$minificati"' EXIT
( cd "$DST" && find . -type f \( -name '*.js' -o -name '*.css' \) -print0 \
    | xargs -0 "$ESBUILD" --minify --legal-comments=none --target=es2020 \
        --outbase=. --outdir="$minificati" --log-level=warning )
( cd "$minificati" && tar -cf - . ) | tar -xf - -C "$DST"

# CSS e JS con la versione nell'URL: un worker vecchio non li trova in cache e
# va in rete, cosi' una pagina non mescola HTML nuovo e script vecchi.
node "$BASE_DIR/scripts/versiona_asset.js" "$DST"

node "$BASE_DIR/scripts/check_export.js" "$DST"

echo "[OK] export pronto in: $DST"
