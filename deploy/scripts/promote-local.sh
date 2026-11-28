#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

push_after_success=false
if [[ "${1:-}" == "--push" ]]; then
  push_after_success=true
elif [[ "${1:-}" != "" ]]; then
  echo "Uso: bash ./deploy/scripts/promote-local.sh [--push]" >&2
  exit 2
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Hay cambios sin commit. Haz commit o guárdalos antes de promover." >&2
  exit 1
fi

for branch in frontendpetcare backendpetcare main; do
  git show-ref --verify --quiet "refs/heads/$branch" || {
    echo "Falta la rama local: $branch" >&2
    exit 1
  }
done

echo "==> Integrando frontendpetcare en main"
git switch main
git merge --no-ff frontendpetcare -m "merge: integrar cambios validados del frontend"

echo "==> Integrando backendpetcare en main"
git merge --no-ff backendpetcare -m "merge: integrar cambios validados del backend"

echo "==> Ejecutando verificación local antes de publicar"
bash ./deploy/scripts/verify-local.sh

if [[ "$push_after_success" == true ]]; then
  echo "==> Publicando en orden: frontend, backend y main"
  git push origin frontendpetcare
  git push origin backendpetcare
  git push origin main
else
  echo "No se hizo push. Usa --push únicamente después de revisar el resultado."
fi

echo "Promoción local completada: ramas de trabajo -> main"
