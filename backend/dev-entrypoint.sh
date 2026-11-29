#!/bin/sh
set -eu

fingerprint() {
  find src -type f -printf '%T@ %p\n' 2>/dev/null | sort | sha256sum
}

mkdir -p target/classes
initial_fingerprint=$(fingerprint)
fingerprint_file=target/classes/.source-fingerprint
if [ ! -f "$fingerprint_file" ] || [ "$(cat "$fingerprint_file")" != "$initial_fingerprint" ]; then
  ./mvnw -B -DskipTests compile
  printf '%s' "$initial_fingerprint" > "$fingerprint_file"
fi
# El contenedor inicia una sola JVM de Spring Boot, sin compilar las pruebas.
# Las pruebas completas se ejecutan por separado desde verify-local.sh.
# Los cambios se compilan de forma incremental y DevTools reinicia la aplicación
# únicamente cuando el vigilante actualiza el archivo de disparo.
./mvnw -B -Dmaven.test.skip=true \
  spring-boot:run &
app_pid=$!
last_fingerprint=$(fingerprint)

cleanup() {
  kill "$app_pid" 2>/dev/null || true
  wait "$app_pid" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

while kill -0 "$app_pid" 2>/dev/null; do
  current_fingerprint=$(fingerprint)
  if [ "$current_fingerprint" != "$last_fingerprint" ]; then
    # Syncthing puede escribir varios archivos del mismo cambio. Esperar a que
    # el árbol quede estable evita compilar y reiniciar varias veces seguidas.
    sleep 2
    stable_fingerprint=$(fingerprint)
    if [ "$stable_fingerprint" != "$last_fingerprint" ]; then
      ./mvnw -q -DskipTests compile || true
      mkdir -p target/classes
      touch target/classes/.reloadtrigger
      printf '%s' "$stable_fingerprint" > "$fingerprint_file"
      last_fingerprint="$stable_fingerprint"
    fi
  fi
  sleep 1
done

wait "$app_pid"
