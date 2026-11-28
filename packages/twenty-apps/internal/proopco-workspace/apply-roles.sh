#!/usr/bin/env bash
# Applies the proopco member roles to a workspace's Custom application. Run it after proopco is installed.
# Usage: ./apply-roles.sh <remote>   (TWENTY_CLI overrides the twenty binary)
set -euo pipefail

remote="${1:?usage: apply-roles.sh <remote>}"
twenty="${TWENTY_CLI:-twenty}"

cd "$(dirname "${BASH_SOURCE[0]}")"

custom_application_id=$(
  "$twenty" api graphql --metadata --remote "$remote" --json --no-input \
    --query '{ currentWorkspace { workspaceCustomApplicationId } }' |
    jq -er '.data.currentWorkspace.workspaceCustomApplicationId'
)

WORKSPACE_CUSTOM_APPLICATION_ID="$custom_application_id" \
  "$twenty" app apply --remote "$remote" --no-input --yes

# Both projects share the portal-linked twenty-client-sdk, and apply just regenerated it for this one.
(cd ../proopco && "$twenty" app generate-client --remote "$remote" --no-input)
