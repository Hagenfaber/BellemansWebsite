#!/usr/bin/env bash
# Creates a new site (a client of the CMS) from sites/_template.
#
#   scripts/new-site.sh <slug> [--name "Display name"] [--dev-users] [--dry-run]
#
# Copies sites/_template to sites/<slug> (its seed bundle included), fills in the slug-derived values of
# the new site.env (realm, OIDC client, API audience, database, bucket), renders the site's Keycloak realm
# with scripts/render-realm.sh and prints the next steps. docs/new-site.md describes the whole onboarding.
#
#   --name NAME    the site's display name (realm display name, docs); defaults to the slug.
#   --dev-users    renders the realm with the development users admin/admin and editor/editor.
#   --dry-run      prints the site.env it would write and the next steps; changes nothing.
# shellcheck source-path=SCRIPTDIR
set -euo pipefail

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
# shellcheck source=lib/site-config.sh
source "$script_dir/lib/site-config.sh"

# The files of the template whose __SLUG__, __DB_NAME__ and __DISPLAY_NAME__ placeholders are filled in.
readonly templated_files=(site.env README.md secrets.env.example)

usage() {
  sed -n '2,/^[^#]/{/^#/!d;/shellcheck/d;s/^# \{0,1\}//;p}' "${BASH_SOURCE[0]}" >&2
  exit 2
}

fail() {
  echo "new-site: $*" >&2
  exit 1
}

# The site directory being created, until it is complete; removed when the script exits before that.
partial_site=

remove_partial_site() {
  local root
  root=$(site_repo_root)
  # Only ever a direct child of sites/ other than the template.
  if [[ -n $partial_site && $partial_site == "$root"/sites/* && $partial_site != "$root/sites/_template" ]]; then
    echo "new-site: removing the incomplete $partial_site" >&2
    rm -rf -- "$partial_site"
  fi
}

# fill_placeholders FILE SLUG DB_NAME DISPLAY_NAME [INDEXNOW_KEY]: prints FILE with its placeholders replaced and the
# template-only block of a README (between the template:start and template:end markers) removed.
fill_placeholders() {
  local file=$1 slug=$2 db_name=$3 display_name=$4 indexnow_key=${5:-} line skipping=
  while IFS= read -r line || [[ -n $line ]]; do
    case $line in
      '<!-- template:start'*) skipping=1 && continue ;;
      '<!-- template:end'*) skipping= && continue ;;
    esac
    [[ -z $skipping ]] || continue
    line=${line//__SLUG__/"$slug"}
    line=${line//__DB_NAME__/"$db_name"}
    line=${line//__DISPLAY_NAME__/"$display_name"}
    line=${line//__INDEXNOW_KEY__/"$indexnow_key"}
    printf '%s\n' "$line"
  done <"$file"
}

# print_next_steps SLUG DB_NAME BUCKET RENDER_FLAGS
print_next_steps() {
  local slug=$1 db_name=$2 bucket=$3 render_flags=$4
  cat <<EOF

Next steps for '$slug' (details in docs/new-site.md):

  1. Settings: edit sites/$slug/site.env (SITE_URL, SITE_DISPLAY_NAME, contact mail settings) and, for a
     deployment, copy sites/$slug/secrets.env.example to sites/$slug/secrets.env and fill in every secret.
     Re-render the realm after changing the realm values or OIDC_CLIENT_SECRET:
       scripts/render-realm.sh $slug$render_flags
  2. Content: replace the neutral starter in sites/$slug/seed/ (languages, globals and theme, pages, media).
  3. Database: on the shared Postgres server
       CREATE ROLE $db_name LOGIN PASSWORD '<password>';
       CREATE DATABASE $db_name OWNER $db_name;
     (the development stack creates DB_NAME itself when its volume is new).
  4. Media bucket: $bucket is created with its anonymous-read policy by the Admin API at startup when
     Media__Storage__EnsureBucket=true; otherwise create it by hand (docs/new-site.md).
  5. Keycloak realm: import sites/$slug/keycloak/realm.json (compose imports it at startup; elsewhere
     kc.sh import or the admin console), then create the first admin user unless --dev-users was used.
  6. Environment and secrets of the three services: docs/new-site.md, "Environment per service".
  7. DNS: the website (SITE_URL), the admin (ADMIN_URL, served by the Admin BFF) and the media base URL
     (MEDIA_PUBLIC_BASE_URL).
  8. Seed: start the Admin API once with Site__SeedPath pointing at sites/$slug/seed; it migrates the
     database and seeds languages, globals, pages and media (idempotent). Locally:
       docker compose -f docker/docker-compose.yml --env-file sites/$slug/site.env --profile apps up -d --build
     or, with the services on the host:
       source scripts/site-env.sh $slug && dotnet run --project backend/Brickhouse.Admin.Api
EOF
}

main() {
  local slug='' display_name='' dev_users='' dry_run=''
  while (($# > 0)); do
    case $1 in
      --name)
        (($# > 1)) || usage
        display_name=$2
        shift
        ;;
      --name=*) display_name=${1#*=} ;;
      --dev-users) dev_users=1 ;;
      --dry-run) dry_run=1 ;;
      -h | --help) usage ;;
      -*) echo "new-site: unknown option $1" >&2 && usage ;;
      *)
        [[ -z $slug ]] || usage
        slug=$1
        ;;
    esac
    shift
  done
  [[ -n $slug ]] || usage
  site_is_valid_slug "$slug" || fail "invalid slug '$slug': a lowercase letter, then 1-30 lowercase letters, digits or hyphens"
  display_name=${display_name:-$slug}
  case $display_name in
    *[\"\\]* | *$'\n'*) fail "the display name may not contain double quotes, backslashes or newlines" ;;
  esac

  local root template_dir target db_name
  root=$(site_repo_root)
  template_dir=$root/sites/_template
  target=$root/sites/$slug
  # Postgres identifiers: hyphens would need quoting everywhere, underscores do not.
  db_name=${slug//-/_}
  # IndexNow's key for the site: 32 hex characters, public by design (docs/search-engines.md).
  local indexnow_key
  indexnow_key=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')
  [[ -d $template_dir ]] || fail "$template_dir not found"
  [[ ! -e $target ]] || fail "$target already exists"

  if [[ -n $dry_run ]]; then
    echo "Dry run: would copy $template_dir to $target and write this site.env:"
    echo
    fill_placeholders "$template_dir/site.env" "$slug" "$db_name" "$display_name" "$indexnow_key"
    echo
    echo "...and render the realm with scripts/render-realm.sh $slug${dev_users:+ --dev-users}."
    return 0
  fi

  # From here on a failure removes the half-made site again.
  partial_site=$target
  trap remove_partial_site EXIT
  cp -R "$template_dir" "$target"
  rm -f -- "$target/secrets.env" "$target/keycloak/realm.json"

  local file
  for file in "${templated_files[@]}"; do
    [[ -f $target/$file ]] || continue
    fill_placeholders "$template_dir/$file" "$slug" "$db_name" "$display_name" "$indexnow_key" >"$target/$file"
  done

  "$script_dir/render-realm.sh" "$slug" ${dev_users:+--dev-users}
  partial_site=

  echo "Created site '$slug' in $target."
  [[ -d $target/seed ]] || echo "Warning: the template has no seed/ yet; add a seed bundle to $target/seed." >&2
  print_next_steps "$slug" "$db_name" "$(site_env_value "$target/site.env" MEDIA_BUCKET)" "${dev_users:+ --dev-users}"
}

main "$@"
