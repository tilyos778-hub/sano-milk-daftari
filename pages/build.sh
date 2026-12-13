#!/usr/bin/env bash
# Telefon nusxasini (GitHub Pages) index.html'dan yig'adi: docs/ papkasiga yozadi.
set -e
cd "$(dirname "$0")/.."
mkdir -p docs
{
  cat pages/head.html
  # claude.ai'dagi "Bu daftarni faqat ko'rishingiz mumkin" xabarlari telefonda kerak emas
  cat index.html
  printf '\n</body>\n</html>\n'
} > docs/index.html
cp pages/shim.js docs/shim.js
cp sano-logo.jpg docs/sano-logo.jpg
touch docs/.nojekyll
echo "docs/ tayyor"
