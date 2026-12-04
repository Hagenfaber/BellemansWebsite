#!/usr/bin/env bash
# Renders the Keycloak realm of one site from docker/keycloak/realm-template.json.
#
#   scripts/render-realm.sh <slug> [--dev-users] [--output FILE]
#
# Values come from sites/<slug>/site.env; as with docker compose, a variable set in the environment wins
# (a production rendering sets ADMIN_URL and BFF_URL that way). The client secret is OIDC_CLIENT_SECRET
# from the environment, else from sites/<slug>/secrets.env, else the development default of
# docker/docker-compose.yml.
#
#   --dev-users    adds the development users admin/admin (both roles) and editor/editor (content-editor).
#                  Without it the realm has no users: a deployment creates its first admin in the
#                  Keycloak admin console (docs/new-site.md).
#   --output FILE  writes FILE instead of sites/<slug>/keycloak/realm.json (which compose imports). Use it
#                  for a production rendering: that file holds the real client secret and is never committed.
# shellcheck source-path=SCRIPTDIR
set -euo pipefail

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
# shellcheck source=lib/site-config.sh
source "$script_dir/lib/site-config.sh"

# The placeholders realm-template.json uses; nothing else in it is substituted.
readonly realm_variables=(KEYCLOAK_REALM SITE_DISPLAY_NAME OIDC_CLIENT_ID OIDC_CLIENT_SECRET API_AUDIENCE ADMIN_URL BFF_URL)

usage() {
  sed -n '2,/^[^#]/{/^#/!d;/shellcheck/d;s/^# \{0,1\}//;p}' "${BASH_SOURCE[0]}" >&2
  exit 2
}

fail() {
  echo "render-realm: $*" >&2
  exit 1
}

# json_string_content VALUE: VALUE escaped for use inside a JSON string.
json_string_content() {
  local value=$1
  value=${value//\\/\\\\}
  value=${value//\"/\\\"}
  value=${value//$'\t'/\\t}
  printf '%s' "$value"
}

# substitute TEMPLATE: prints TEMPLATE with every ${NAME} of realm_variables replaced by the exported value.
substitute() {
  local template=$1 name content shell_format=
  if command -v envsubst >/dev/null 2>&1; then
    for name in "${realm_variables[@]}"; do
      shell_format+="\${$name} "
    done
    envsubst "$shell_format" <"$template"
  else
    # The portable equivalent: bash pattern substitution. The replacement is quoted, so a "&" in a value
    # stays literal (bash 5.2's patsub_replacement).
    content=$(<"$template")
    for name in "${realm_variables[@]}"; do
      content=${content//"\${$name}"/"${!name}"}
    done
    printf '%s\n' "$content"
  fi
}

# add_users_and_validate REALM_JSON USERS_JSON: prints the realm with its users replaced by USERS_JSON's
# array, as indented JSON; fails when either is not valid JSON. Uses jq, else python3.
add_users_and_validate() {
  local realm=$1 users=$2
  if command -v jq >/dev/null 2>&1; then
    jq --slurpfile users "$users" '.users = $users[0]' "$realm"
  elif command -v python3 >/dev/null 2>&1; then
    python3 - "$realm" "$users" <<'PY'
import json, sys
with open(sys.argv[1], encoding="utf-8") as f:
    realm = json.load(f)
with open(sys.argv[2], encoding="utf-8") as f:
    realm["users"] = json.load(f)
print(json.dumps(realm, indent=2, ensure_ascii=False))
PY
  else
    fail "needs jq or python3 to validate the realm JSON"
  fi
}

main() {
  local slug='' dev_users='' output=''
  while (($# > 0)); do
    case $1 in
      --dev-users) dev_users=1 ;;
      --output)
        (($# > 1)) || usage
        output=$2
        shift
        ;;
      --output=*) output=${1#*=} ;;
      -h | --help) usage ;;
      -*) echo "render-realm: unknown option $1" >&2 && usage ;;
      *)
        [[ -z $slug ]] || usage
        slug=$1
        ;;
    esac
    shift
  done
  [[ -n $slug ]] || usage
  site_is_valid_slug "$slug" || fail "invalid slug '$slug' (expected ^[a-z][a-z0-9-]{1,30}\$)"

  local root site_dir site_env template users_file
  root=$(site_repo_root)
  site_dir=$root/sites/$slug
  site_env=$site_dir/site.env
  template=$root/docker/keycloak/realm-template.json
  users_file=$root/docker/keycloak/dev-users.json
  [[ -f $site_env ]] || fail "$site_env not found (scripts/new-site.sh creates it)"
  output=${output:-$site_dir/keycloak/realm.json}

  local name value realm_name=''
  for name in "${realm_variables[@]}"; do
    if [[ $name == OIDC_CLIENT_SECRET ]]; then
      value=$(site_secret_value "$site_dir" OIDC_CLIENT_SECRET "$SITE_DEV_OIDC_CLIENT_SECRET")
    else
      value=${!name:-}
      [[ -n $value ]] || value=$(site_env_value "$site_env" "$name")
    fi
    [[ -n $value ]] || fail "$name is empty in $site_env"
    # Origins without a trailing slash, so "<origin>/*" is a valid redirect pattern.
    [[ $name == *_URL ]] && value=${value%/}
    [[ $name == KEYCLOAK_REALM ]] && realm_name=$value
    export "$name=$(json_string_content "$value")"
  done

  local work rendered
  work=$(mktemp -d)
  # shellcheck disable=SC2064 # expand now: $work is local to main
  trap "rm -rf '$work'" EXIT
  substitute "$template" >"$work/substituted.json"
  # A placeholder the template uses but realm_variables does not list.
  local leftover
  leftover=$(grep -o '[$][{][A-Za-z_]*[}]' "$work/substituted.json" | sort -u | tr '\n' ' ' || true)
  [[ -z $leftover ]] || fail "unresolved placeholder in the rendering: $leftover"
  if [[ -n $dev_users ]]; then
    rendered=$(add_users_and_validate "$work/substituted.json" "$users_file") || fail "the rendering is not valid JSON"
  else
    echo '[]' >"$work/no-users.json"
    rendered=$(add_users_and_validate "$work/substituted.json" "$work/no-users.json") || fail "the rendering is not valid JSON"
  fi

  mkdir -p "$(dirname "$output")"
  printf '%s\n' "$rendered" >"$work/realm.json"
  mv "$work/realm.json" "$output"
  echo "Rendered realm '$realm_name' for site '$slug' into $output${dev_users:+ (with development users)}."
}

main "$@"
