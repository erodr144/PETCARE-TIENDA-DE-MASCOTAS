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

# Conserva los contenedores y los volúmenes para que un cambio de código no
# obligue a reconstruir ni reiniciar toda la aplicación desde cero.
"${COMPOSE[@]}" --env-file .env -f compose.yaml up -d --build

echo
echo "Esperando a que la API termine de iniciar"
backend_ready=false
for attempt in $(seq 1 180); do
  if curl --silent --fail --max-time 2 http://127.0.0.1:8081/services >/dev/null 2>&1; then
    backend_ready=true
    break
  fi
  sleep 2
done

echo
if [[ "$backend_ready" == true ]]; then
  echo "PetCare está disponible en http://localhost:5173"
else
  echo "La interfaz está levantada, pero la API todavía no responde en http://localhost:8081"
  echo "Revisa los registros con: podman logs -f petcare-backend"
fi
podman ps --filter name=petcare-db --filter name=petcare-backend --filter name=petcare-frontend
