#!/bin/zsh
cd -- "${0:A:h}" || exit 1
if command -v node >/dev/null; then
  node check.cjs
else
  print 'SKIP - Node.js not found. Open Terminal and check node -v.' | tee Buildwise-macOS-no-node.txt
fi
