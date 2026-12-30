#!/usr/bin/env bash
# Se ejecuta una sola vez, al crear el Codespace.
set -euo pipefail

npm run install:all
npm --prefix server run setup:env

# En Codespaces la página tiene una URL pública: hay que autorizar ese origen.
if [[ -n "${CODESPACE_NAME:-}" ]]; then
  domain="$GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN"
  origins="http://localhost:5173,http://localhost:3000"
  origins+=",https://${CODESPACE_NAME}-5173.${domain}"
  origins+=",https://${CODESPACE_NAME}-3000.${domain}"
  sed -i "s|^CLIENT_ORIGIN=.*|CLIENT_ORIGIN=${origins}|" server/.env
fi
