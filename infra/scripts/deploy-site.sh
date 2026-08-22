#!/usr/bin/env bash
# Builds the site and deploys the build output to the S3 bucket / CloudFront
# distribution provisioned by the Pulumi stack in infra/.
#
# Usage: infra/scripts/deploy-site.sh [stack-name]
# Defaults to the "production" stack.

set -euo pipefail

STACK="${1:-production}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(dirname "$SCRIPT_DIR")"
SITE_DIR="$(cd "$INFRA_DIR/../site" && pwd)"

echo "==> Building site (site/)"
(cd "$SITE_DIR" && pnpm run build)

echo "==> Reading stack outputs from '$STACK'"
BUCKET_NAME="$(pulumi -C "$INFRA_DIR" -s "$STACK" stack output bucketName)"
DISTRIBUTION_ID="$(pulumi -C "$INFRA_DIR" -s "$STACK" stack output distributionId)"

if [[ -z "$BUCKET_NAME" || -z "$DISTRIBUTION_ID" ]]; then
  echo "error: missing bucketName/distributionId outputs for stack '$STACK' -- has 'pulumi up' been run?" >&2
  exit 1
fi

echo "==> Syncing site/dist to s3://$BUCKET_NAME"
aws s3 sync "$SITE_DIR/dist/" "s3://$BUCKET_NAME" --delete

echo "==> Invalidating CloudFront distribution $DISTRIBUTION_ID"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*"

SITE_URL="$(pulumi -C "$INFRA_DIR" -s "$STACK" stack output siteUrl)"
echo "==> Done. $SITE_URL"
