#!/bin/sh
# Panel sahifasini tartil-bot repo'sidan oladi va ilovaga moslaydi:
#  - Telegram WebApp skriptini olib tashlaydi (ilova o'zi ta'minlaydi, offline ishlaydi)
#  - ilova qobig'i (ilova.js) panel kodidan oldin yuklanadi
# Ishlatish: scripts/sync-panel.sh /path/to/tartil-bot/webapp/index.html
set -eu
SRC="${1:?ishlatish: scripts/sync-panel.sh /path/to/tartil-bot/webapp/index.html}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"
sed -e '/telegram.org\/js\/telegram-web-app.js/d' "$SRC" \
  | awk 'BEGIN{done=0} !done && /^<script>$/ {print "<script src=\"ilova.js\"></script>"; done=1} {print}' \
  > "$DIR/www/index.html"
grep -q 'ilova.js' "$DIR/www/index.html" || { echo "xato: ilova.js joylanmadi" >&2; exit 1; }
echo "www/index.html yangilandi: $(wc -c < "$DIR/www/index.html") bayt"
