# shellcheck shell=bash
# Helpers shared by the scripts in scripts/: where the repository is, how to read a site's env files and
# which development defaults apply. Defines functions and SITE_DEV_* constants only; it runs nothing.
# Everything is prefixed site_ / SITE_DEV_, and site_config_unload removes it again (scripts/site-env.sh is
# sourced into an interactive shell and cleans up after itself).

# The development defaults for the secrets. They must equal the ${VAR:-default}s in
# docker/docker-compose.yml, so a host run and the compose stack talk to each other.
# shellcheck disable=SC2034 # used by the scripts that source this file
SITE_DEV_DB_PASSWORD=cms
SITE_DEV_RUSTFS_ACCESS_KEY=rustfsadmin
SITE_DEV_RUSTFS_SECRET_KEY=rustfsadmin
SITE_DEV_OIDC_CLIENT_SECRET=dev-admin-client-secret
SITE_DEV_PREVIEW_SIGNING_KEY=dev-preview-signing-key-change-me-0123456789

# The repository root: the parent of the directory holding this file's directory (scripts/lib/..).
site_repo_root() {
  (cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
}

# site_is_valid_slug SLUG: a lowercase letter, then 1-30 lowercase letters, digits or hyphens.
site_is_valid_slug() {
  [[ $1 =~ ^[a-z][a-z0-9-]{1,30}$ ]]
}

# site_env_value FILE KEY: prints KEY's value in FILE, or nothing when FILE or KEY is absent. Reads the
# subset of the compose env-file format the site files use: KEY=value lines (the last one wins), comment
# and blank lines, values optionally wrapped in double or single quotes, and a " # comment" after an
# unquoted value. No escapes and no variable references.
site_env_value() {
  local file=$1 key=$2 line value found=
  [[ -f $file ]] || return 0
  while IFS= read -r line || [[ -n $line ]]; do
    line=${line%$'\r'}
    case $line in
      "$key="*) value=${line#*=} found=1 ;;
      "export $key="*) value=${line#*=} found=1 ;;
    esac
  done <"$file"
  [[ -n $found ]] || return 0
  case $value in
    \"*) value=${value#\"} value=${value%\"*} ;;
    \'*) value=${value#\'} value=${value%\'*} ;;
    *)
      value=${value%%[[:space:]]#*}
      value=${value%"${value##*[![:space:]]}"}
      ;;
  esac
  printf '%s' "$value"
}

# site_secret_value SITE_DIR KEY DEFAULT: the environment's KEY when non-empty, else KEY from
# SITE_DIR/secrets.env when non-empty, else DEFAULT. The same order docker compose applies with
# `--env-file site.env --env-file secrets.env` and `${KEY:-DEFAULT}`.
site_secret_value() {
  local site_dir=$1 key=$2 default=$3 value
  value=${!key:-}
  [[ -n $value ]] || value=$(site_env_value "$site_dir/secrets.env" "$key")
  [[ -n $value ]] || value=$default
  printf '%s' "$value"
}

# site_config_unload: removes the functions and constants above from the current shell.
site_config_unload() {
  unset -f site_repo_root site_is_valid_slug site_env_value site_secret_value site_config_unload
  unset SITE_DEV_DB_PASSWORD SITE_DEV_RUSTFS_ACCESS_KEY SITE_DEV_RUSTFS_SECRET_KEY \
    SITE_DEV_OIDC_CLIENT_SECRET SITE_DEV_PREVIEW_SIGNING_KEY
}
