#!/usr/bin/env bash
# Development only: drops a site's database in the local compose Postgres, so the next Admin API start
# migrates and seeds it again from sites/<slug>/seed.
#
#   scripts/reset-dev-db.sh <slug> [--yes]
#
# Every page, version, redirect, contact request and globals edit of the site is lost. Keycloak and the
# media bucket are untouched: on the next seed, media files already in the bucket are reused and missing
# ones uploaded again. Stop the Admin and Public APIs first (open connections are closed regardless),
# then start the Admin API (it seeds), then the Public API.
#
#   --yes    drops without asking.
# shellcheck source-path=SCRIPTDIR
set -euo pipefail

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
# shellcheck source=lib/site-config.sh
source "$script_dir/lib/site-config.sh"

usage() {
  sed -n '2,/^[^#]/{/^#/!d;/shellcheck/d;s/^# \{0,1\}//;p}' "${BASH_SOURCE[0]}" >&2
  exit 2
}

fail() {
  echo "reset-dev-db: $*" >&2
  exit 1
}

main() {
  local slug='' confirmed=''
  while [[ $# -gt 0 ]]; do
    case $1 in
      --yes) confirmed=1 ;;
      -h | --help) usage ;;
      -*) usage ;;
      *) [[ -z $slug ]] || usage; slug=$1 ;;
    esac
    shift
  done
  [[ -n $slug ]] || usage
  site_is_valid_slug "$slug" || fail "invalid slug '$slug'"

  local root site_env db_name
  root=$(site_repo_root)
  site_env=$root/sites/$slug/site.env
  [[ -f $site_env ]] || fail "$site_env not found"
  db_name=$(site_env_value "$site_env" DB_NAME)
  [[ $db_name =~ ^[a-z_][a-z0-9_]*$ ]] || fail "DB_NAME '$db_name' in $site_env is not a plain database name"

  if [[ -z $confirmed ]]; then
    local answer
    read -r -p "Drop the development database '$db_name' of site '$slug'? [y/N] " answer
    [[ $answer == [yY] ]] || fail "nothing dropped"
  fi

  # Connected to the maintenance database; FORCE closes the APIs' open connections.
  docker compose -f "$root/docker/docker-compose.yml" --env-file "$site_env" exec -T postgres \
    psql -U cms -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"$db_name\" WITH (FORCE);"
  echo "Dropped '$db_name'. Start the Admin API to migrate and seed it again (source scripts/site-env.sh $slug)."
}

main "$@"
