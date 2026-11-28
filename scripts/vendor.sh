#!/usr/bin/env bash
# Baixa as bibliotecas para /vendor (rode uma única vez, com internet).
# O site em si nunca acessa CDN: tudo roda offline a partir de /vendor.
set -euo pipefail
cd "$(dirname "$0")/../vendor"
CDN=https://cdn.jsdelivr.net/npm
curl -fL -o 3d-force-graph.min.js  $CDN/3d-force-graph@1.73.4/dist/3d-force-graph.min.js
curl -fL -o force-graph.min.js     $CDN/force-graph@1.43.5/dist/force-graph.min.js
curl -fL -o three-spritetext.min.js $CDN/three-spritetext@1.8.2/dist/three-spritetext.min.js
# three r168 (mesma versão embutida no 3d-force-graph) – CJS embrulhado para expor window.THREE
curl -fL -o /tmp/three.cjs $CDN/three@0.168.0/build/three.cjs
{ echo "/* three r168 (CJS build wrapped for browsers; exposes window.THREE) */"
  echo ";(function(){var exports={},module={exports:exports};"
  cat /tmp/three.cjs
  echo ";window.THREE=module.exports;})();"; } > three.js
echo "ok"
