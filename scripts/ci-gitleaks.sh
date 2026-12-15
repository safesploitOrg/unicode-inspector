#!/usr/bin/env bash
set -euo pipefail
readonly GITLEAKS_VERSION=8.30.1
readonly GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
readonly DOWNLOAD_URL="https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz"

main() {
  local status fixture
  [[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'CI scanner requires Linux x86_64' >&2; return 1; }
  TEMP_DIR="$(mktemp -d)"
  trap 'rm -rf -- "$TEMP_DIR"' EXIT
  curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 --max-time 180 "$DOWNLOAD_URL" --output "$TEMP_DIR/gitleaks.tar.gz"
  printf '%s  %s\n' "$GITLEAKS_SHA256" "$TEMP_DIR/gitleaks.tar.gz" | sha256sum --check --status
  tar -xzf "$TEMP_DIR/gitleaks.tar.gz" -C "$TEMP_DIR" -- gitleaks
  "$TEMP_DIR/gitleaks" version
  # Build a synthetic token-shaped fixture in an isolated directory, never a real credential.
  fixture="$TEMP_DIR/fixture"
  mkdir "$fixture"
  local token_body
  token_body="$(printf '%s' 'unicode-inspector-synthetic-security-fixture' | sha256sum | cut -c1-36)"
  printf 'test_token = "ghp_%s"\n' "$token_body" > "$fixture/test.txt"
  status=0
  "$TEMP_DIR/gitleaks" dir "$fixture" --redact=100 --exit-code=17 || status=$?
  [[ "$status" == 17 ]] || { echo 'Secret scanner negative control did not block as expected.' >&2; return 1; }
  "$TEMP_DIR/gitleaks" git . --redact=100 --exit-code=1 --log-opts='--all'
  "$TEMP_DIR/gitleaks" dir . --redact=100 --exit-code=1
}
main "$@"
