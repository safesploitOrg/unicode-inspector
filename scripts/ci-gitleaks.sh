#!/usr/bin/env bash
set -euo pipefail
readonly GITLEAKS_VERSION=8.30.1
readonly GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
readonly DOWNLOAD_URL="https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz"

scan_repository() {
  local mode="$1" status=0 report
  shift
  report="$TEMP_DIR/${mode}-report.json"
  "$TEMP_DIR/gitleaks" "$mode" . --redact=100 --exit-code=17 \
    --report-format=json --report-path="$report" "$@" || status=$?
  if [[ "$status" != 0 && "$status" != 17 ]]; then
    printf 'Gitleaks %s scanner error (exit %s).\n' "$mode" "$status" >&2
    return 1
  fi
  python3 scripts/gitleaks_report.py "$report" "$status" || return 1
  if [[ "$status" == 17 ]]; then
    printf 'Gitleaks %s scan found potential credentials; gate blocked.\n' "$mode" >&2
    return 1
  fi
}

main() {
  local status fixture failed=0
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
  # Run both scans even if one finds a potential credential; neither can pass on findings.
  scan_repository git --log-opts='--all' || failed=1
  scan_repository dir || failed=1
  return "$failed"
}
main "$@"
