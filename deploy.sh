#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
stage(){
 mkdir -p server/hosting
 for file in index.html auth.js firebase-config.js coach.js game.js wood.svg kumo.svg; do
   cp "$file" "server/hosting/$file"
 done
}
mode=${1:-game}
case "$mode" in
  stage) stage; exit 0 ;;
  hosting) stage; targets=hosting ;;
  game) stage; targets=hosting,functions:kumoProgress,functions:kumoMove ;;
  coach) targets=functions:kumoCoach ;;
  *) echo "bash deploy.sh [hosting|game|coach]"; exit 1 ;;
esac
cd server
if [[ "$mode" != hosting ]]; then
  npm --prefix functions install --omit=dev
fi
if command -v firebase >/dev/null; then cli=(firebase); else cli=(npx --yes firebase-tools); fi
"${cli[@]}" deploy --project kumo-go --only "$targets"
