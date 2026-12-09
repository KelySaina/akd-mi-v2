#!/usr/bin/env bash
# Keep a gitignored .env from drifting behind its tracked .env.example.
#
#   scripts/sync-env.sh [portal]        # default: portal (portal/.env)
#   scripts/sync-env.sh <dir> --check   # report only, change nothing, exit 1 on drift
#
# .env.example is the contract; .env is the local copy that holds real values and
# is never overwritten. This only ever APPENDS keys that .env lacks:
#   - a key with a safe default (127.0.0.1, empty, a port) is added with the
#     example's value, so behaviour stays what the code already defaults to;
#   - a key whose example value is a placeholder (changeme, please-change-me…)
#     is NOT copied — a secret must be chosen by a person. It is reported, and
#     deploy-portal.sh's preflight refuses to run on the placeholder anyway.
# Keys in .env that the example no longer has are reported, never removed.
# Values are never printed, so the output is safe to paste into a ticket.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${PROJECT_DIR:-$(dirname "$SCRIPT_DIR")}"

TARGET="${1:-portal}"
CHECK=0
[[ "${2:-}" == "--check" ]] && CHECK=1
[[ "$TARGET" == "--check" ]] && { TARGET="portal"; CHECK=1; }

DIR="$PROJECT_DIR/$TARGET"
EXAMPLE="$DIR/.env.example"
ENVF="$DIR/.env"

[[ -f "$EXAMPLE" ]] || { echo "sync-env: $EXAMPLE not found" >&2; exit 2; }
if [[ ! -f "$ENVF" ]]; then
    echo "sync-env: $ENVF does not exist — copy .env.example to it and fill it in." >&2
    exit 2
fi

keys_of() { sed -nE 's/^([A-Za-z_][A-Za-z0-9_]*)=.*/\1/p' "$1" | sort -u; }
value_of() { sed -n "s/^$2=//p" "$1" | tail -n1; }
is_placeholder() {
    case "$1" in *changeme*|*please-change-me*|"<"*">") return 0 ;; *) return 1 ;; esac
}

missing=()
while IFS= read -r k; do missing+=("$k"); done \
    < <(comm -23 <(keys_of "$EXAMPLE") <(keys_of "$ENVF"))
# "Obsolete" must also count keys the example documents but leaves commented out
# (e.g. "# AKDMI_PROJECT_DIR=/path"): they are optional, not removed.
documented_keys() {
    { keys_of "$EXAMPLE"; sed -nE 's/^#[[:space:]]*([A-Z][A-Z0-9_]*)=.*/\1/p' "$EXAMPLE"; } | sort -u
}
obsolete=()
while IFS= read -r k; do obsolete+=("$k"); done \
    < <(comm -13 <(documented_keys) <(keys_of "$ENVF"))

added=(); needs_human=()
for k in ${missing[@]+"${missing[@]}"}; do
    v="$(value_of "$EXAMPLE" "$k")"
    if is_placeholder "$v"; then
        needs_human+=("$k")
    else
        added+=("$k")
    fi
done

if (( ! CHECK )) && (( ${#added[@]} )); then
    # Guarantee a newline before appending, or the first key glues onto the last line.
    [[ -n "$(tail -c1 "$ENVF")" ]] && echo >> "$ENVF"
    {
        echo
        echo "# ── Added by scripts/sync-env.sh $(date -u +%Y-%m-%d) (new in .env.example) ──"
        for k in "${added[@]}"; do echo "$k=$(value_of "$EXAMPLE" "$k")"; done
    } >> "$ENVF"
fi

verb="added"; (( CHECK )) && verb="missing"
(( ${#added[@]} ))       && echo "sync-env: $TARGET/.env $verb: ${added[*]}"
(( ${#needs_human[@]} )) && echo "sync-env: $TARGET/.env needs a real value (example is a placeholder): ${needs_human[*]}"
(( ${#obsolete[@]} ))    && echo "sync-env: $TARGET/.env has keys the example no longer lists (kept): ${obsolete[*]}"
(( ${#added[@]} + ${#needs_human[@]} + ${#obsolete[@]} == 0 )) && echo "sync-env: $TARGET/.env is in step with .env.example"

if (( CHECK )) && (( ${#added[@]} + ${#needs_human[@]} )); then exit 1; fi
exit 0
