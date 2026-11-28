#!/bin/sh
set -eu

fingerprint() {
  find src -type f -printf '%T@ %p\n' 2>/dev/null | sort | sha256sum
}

./mvnw -B -DskipTests compile
./mvnw -B spring-boot:run &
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
    ./mvnw -q -DskipTests compile || true
    last_fingerprint="$current_fingerprint"
  fi
  sleep 1
done

wait "$app_pid"
