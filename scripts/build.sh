#!/usr/bin/env bash
# Build the hosted site in dist/ (used by Vercel and any static host).
# index.html is authored as a page fragment; scripts/build_pages.js wraps it into one HTML file per
# page (/, /m5, /ms1, /map, …), each with its own title, description and link preview.
# Optional: SITE_URL=https://example.org  BASE_PATH=/sub-folder/   (see scripts/build_pages.js)
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
cp -r assets dist/assets
node scripts/build_pages.js
echo "Built dist/ ($(find dist -type f | wc -l) files)"
