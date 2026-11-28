#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

if command -v podman-compose >/dev/null 2>&1; then
  COMPOSE=(podman-compose)
elif podman compose version >/dev/null 2>&1; then
  COMPOSE=(podman compose)
else
  echo "Se necesita podman-compose o el subcomando podman compose." >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Se creó .env con valores de desarrollo"
fi

"${COMPOSE[@]}" --env-file .env -f compose.yaml down >/dev/null 2>&1 || true
"${COMPOSE[@]}" --env-file .env -f compose.yaml up -d --build

echo
echo "PetCare está disponible en http://localhost:5173"
podman ps --filter name=petcare-db --filter name=petcare-backend --filter name=petcare-frontend
