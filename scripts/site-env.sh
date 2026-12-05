# shellcheck shell=bash source-path=SCRIPTDIR
# Exports the configuration for running the three .NET services on the host (dotnet run) against the
# development compose stack of one site. Source it from bash; it leaves no shell options changed:
#
#   docker compose -f docker/docker-compose.yml --env-file sites/<slug>/site.env up -d
#   source scripts/site-env.sh <slug>
#   dotnet run --project backend/Brickhouse.Admin.Api     # http://localhost:5201
#   dotnet run --project backend/Brickhouse.Public.Api    # http://localhost:5101
#   dotnet run --project backend/Brickhouse.Admin.Bff     # http://localhost:5301
#
# Values come from sites/<slug>/site.env; secrets from the environment, else sites/<slug>/secrets.env, else
# the development defaults of docker/docker-compose.yml. The contact delivery keys (CONTACT_*, GRAPH_*)
# also come from the environment or secrets.env first, so one developer can test Microsoft Graph locally. The three services share one set of variables:
# each reads its own keys. ASPNETCORE_ENVIRONMENT is left to the launch profiles (Development).
# Sourcing it again for another site replaces the previous site's values.

if [ -z "${BASH_VERSION:-}" ]; then
  echo "site-env.sh: source this from bash" >&2
  # shellcheck disable=SC2317 # reached when this file is executed instead of sourced
  return 1 2>/dev/null || exit 1
fi
if ! (return 0 2>/dev/null); then
  echo "site-env.sh: source it instead of running it: source ${BASH_SOURCE[0]} <slug>" >&2
  exit 2
fi

_site_env_main() {
  local slug=${1:-}
  if [[ -z $slug || $# -ne 1 ]]; then
    echo "usage: source scripts/site-env.sh <slug>" >&2
    return 2
  fi
  if ! site_is_valid_slug "$slug"; then
    echo "site-env.sh: invalid slug '$slug'" >&2
    return 2
  fi

  local root site_dir site_env
  root=$(site_repo_root)
  site_dir=$root/sites/$slug
  site_env=$site_dir/site.env
  if [[ ! -f $site_env ]]; then
    echo "site-env.sh: $site_env not found" >&2
    return 1
  fi

  local name missing=
  for name in DB_NAME KEYCLOAK_REALM OIDC_CLIENT_ID API_AUDIENCE MEDIA_BUCKET MEDIA_PUBLIC_BASE_URL; do
    [[ -n $(site_env_value "$site_env" "$name") ]] || missing+=" $name"
  done
  if [[ -n $missing ]]; then
    echo "site-env.sh: empty in $site_env:$missing" >&2
    return 1
  fi

  local db_name realm
  db_name=$(site_env_value "$site_env" DB_NAME)
  realm=$(site_env_value "$site_env" KEYCLOAK_REALM)

  # Leftovers of a previous site: more recipients, or the compose-only metadata addresses.
  for name in $(compgen -e); do
    case $name in
      ContactRequests__Graph__Recipients__*) unset "$name" ;;
    esac
  done
  unset Authentication__MetadataAddress Oidc__MetadataAddress

  # Contact delivery may be switched on for one developer only: the environment, else secrets.env, else
  # site.env. Then a local Graph test never needs a change to the committed site.env.
  _site_contact_value() { site_secret_value "$site_dir" "$1" "$(site_env_value "$site_env" "$1")"; }

  # Shared by the Admin API and the Public API.
  ConnectionStrings__Brickhouse="Host=localhost;Port=5440;Database=$db_name;Username=cms;Password=$(site_secret_value "$site_dir" DB_PASSWORD "$SITE_DEV_DB_PASSWORD")"
  Media__PublicBaseUrl=$(site_env_value "$site_env" MEDIA_PUBLIC_BASE_URL)
  Preview__SigningKey=$(site_secret_value "$site_dir" PREVIEW_SIGNING_KEY "$SITE_DEV_PREVIEW_SIGNING_KEY")

  # Admin API.
  Database__MigrateOnStartup=true
  Authentication__Authority=http://localhost:8190/realms/$realm
  Authentication__Audience=$(site_env_value "$site_env" API_AUDIENCE)
  Authentication__RequireHttpsMetadata=false
  Site__SeedPath=$site_dir/seed
  Media__Storage__ServiceUrl=http://localhost:9400
  Media__Storage__Bucket=$(site_env_value "$site_env" MEDIA_BUCKET)
  Media__Storage__AccessKey=$(site_secret_value "$site_dir" RUSTFS_ACCESS_KEY "$SITE_DEV_RUSTFS_ACCESS_KEY")
  Media__Storage__SecretKey=$(site_secret_value "$site_dir" RUSTFS_SECRET_KEY "$SITE_DEV_RUSTFS_SECRET_KEY")
  Media__Storage__EnsureBucket=true
  Translation__DeepL__ApiKey=$(site_secret_value "$site_dir" DEEPL_API_KEY "")
  ContactRequests__Sender=$(_site_contact_value CONTACT_SENDER)
  ContactRequests__Sender=${ContactRequests__Sender:-Log}
  ContactRequests__Graph__TenantId=$(_site_contact_value GRAPH_TENANT_ID)
  ContactRequests__Graph__ClientId=$(_site_contact_value GRAPH_CLIENT_ID)
  ContactRequests__Graph__ClientSecret=$(site_secret_value "$site_dir" GRAPH_CLIENT_SECRET "")
  ContactRequests__Graph__SenderMailbox=$(_site_contact_value CONTACT_SENDER_MAILBOX)
  IndexNow__Enabled=$(site_env_value "$site_env" INDEXNOW_ENABLED)
  IndexNow__Enabled=${IndexNow__Enabled:-false}
  IndexNow__Key=$(site_env_value "$site_env" INDEXNOW_KEY)
  IndexNow__SiteUrl=$(site_env_value "$site_env" SITE_URL)

  # Public API: the website's dev server calls it from loopback.
  ForwardedHeaders__KnownNetworks__0=127.0.0.0/8

  # Admin BFF.
  Bff__AdminApiUrl=http://localhost:5201
  Bff__WebsiteUrl=$(site_env_value "$site_env" WEBSITE_URL)
  Bff__WebsiteUrl=${Bff__WebsiteUrl:-http://localhost:3000}
  Oidc__Authority=http://localhost:8190/realms/$realm
  Oidc__ClientId=$(site_env_value "$site_env" OIDC_CLIENT_ID)
  Oidc__ClientSecret=$(site_secret_value "$site_dir" OIDC_CLIENT_SECRET "$SITE_DEV_OIDC_CLIENT_SECRET")
  Oidc__RequireHttpsMetadata=false

  export ConnectionStrings__Brickhouse Media__PublicBaseUrl Preview__SigningKey \
    Database__MigrateOnStartup Authentication__Authority Authentication__Audience \
    Authentication__RequireHttpsMetadata Site__SeedPath Media__Storage__ServiceUrl Media__Storage__Bucket \
    Media__Storage__AccessKey Media__Storage__SecretKey Media__Storage__EnsureBucket Translation__DeepL__ApiKey \
    ContactRequests__Sender ContactRequests__Graph__TenantId ContactRequests__Graph__ClientId \
    ContactRequests__Graph__ClientSecret ContactRequests__Graph__SenderMailbox \
    IndexNow__Enabled IndexNow__Key IndexNow__SiteUrl \
    ForwardedHeaders__KnownNetworks__0 \
    Bff__AdminApiUrl Bff__WebsiteUrl Oidc__Authority Oidc__ClientId Oidc__ClientSecret Oidc__RequireHttpsMetadata

  # CONTACT_RECIPIENTS is comma-separated; the configuration wants one indexed key per address.
  local recipients recipient index=0
  IFS=, read -r -a recipients <<<"$(_site_contact_value CONTACT_RECIPIENTS)"
  for recipient in "${recipients[@]}"; do
    recipient=${recipient#"${recipient%%[![:space:]]*}"}
    recipient=${recipient%"${recipient##*[![:space:]]}"}
    [[ -n $recipient ]] || continue
    export "ContactRequests__Graph__Recipients__$index=$recipient"
    index=$((index + 1))
  done

  unset -f _site_contact_value
  echo "site-env.sh: exported the host-run configuration of site '$slug' (realm $realm, database $db_name, seed $site_dir/seed)." >&2
}

# shellcheck source=lib/site-config.sh
if source "$(dirname "${BASH_SOURCE[0]}")/lib/site-config.sh"; then
  # In an if, so a caller's `set -e` cannot end the shell before the clean-up below.
  if _site_env_main "$@"; then _site_env_status=0; else _site_env_status=$?; fi
  site_config_unload
else
  _site_env_status=1
fi
unset -f _site_env_main
# Ends the sourcing with the status of the export (0 when it worked) without keeping a helper variable.
eval "unset _site_env_status; return $_site_env_status"
