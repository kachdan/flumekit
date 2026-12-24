#!/usr/bin/env bash
# Proves the spec check fails when code and spec drift apart, in both directions.
set -u
here="$(cd "$(dirname "$0")/.." && pwd)"
fail=0
run() { # name, expect (pass|fail), setup
  local t; t="$(mktemp -d)"; cp -r "$here/specs" "$here/src" "$t/"
  (cd "$t" && eval "$3")
  if SPEC_ROOT="$t" node "$here/scripts/check-specs.mjs" >"$t/out" 2>&1; then got=pass; else got=fail; fi
  if [ "$got" = "$2" ]; then echo "pass  $1"; else echo "FAIL  $1 (expected $2, got $got)"; sed -n '1,200p' "$t/out" | grep "✗\|    " | head -5; fail=1; fi
  rm -rf "$t"
}
run "today's specs match the code" pass "true"
run "code adds a Button variant the spec doesn't have" fail "sed -i 's/\"ghost\" | \"danger\"/\"ghost\" | \"danger\" | \"outline\"/' src/Button.tsx"
run "spec adds a Badge severity the code doesn't have" fail "sed -i 's/\"low\": \"Low\"/\"low\": \"Low\", \"info\": \"Info\"/' specs/badge.spec.json"
run "code drops the Button icon" fail "sed -i '/icon?: ReactNode;/d' src/Button.tsx"
run "code adds a prop nobody wrote down" fail "sed -i 's/  decorative?: boolean;/  decorative?: boolean;\n  ring?: boolean;/' src/Avatar.tsx"
exit $fail
