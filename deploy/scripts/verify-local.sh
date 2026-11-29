#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

echo "==> Levantando el entorno local"
bash ./deploy/scripts/up-local.sh

wait_for_url() {
  local url="$1"
  local label="$2"
  for attempt in $(seq 1 180); do
    if curl --silent --fail --max-time 3 "$url" >/dev/null; then
      echo "OK  $label: $url"
      return 0
    fi
    sleep 2
  done
  echo "ERROR: no respondió $label: $url" >&2
  return 1
}

wait_for_url "http://127.0.0.1:5173/" "frontend"
wait_for_url "http://127.0.0.1:8081/services" "backend"
services_response="$(curl --silent --fail --max-time 5 http://127.0.0.1:8081/services)"
service_id="$(printf '%s' "$services_response" | sed -n 's/^\[{"id":"\([^"]*\)".*/\1/p')"
if [[ -z "$service_id" ]]; then
  echo "ERROR: el backend respondió, pero no devolvió servicios" >&2
  exit 1
fi
service_detail="$(curl --silent --fail --max-time 5 "http://127.0.0.1:8081/services/$service_id")"
if [[ "$service_detail" != *'"freeSlots":'* || "$service_detail" == *'"freeSlots":[]'* ]]; then
  echo "ERROR: el detalle del servicio no expuso franjas disponibles" >&2
  exit 1
fi
echo "OK  disponibilidad: /services/$service_id"

echo "==> Ejecutando pruebas del backend dentro del contenedor"
podman exec petcare-backend sh -lc 'cd /app && ./mvnw -B test'

echo
echo "Verificación local completada correctamente"
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:8081"
