# infra

Pulumi (TypeScript) program that provisions the AWS resources for hosting
[`site/`](../site): a private S3 bucket serving static assets behind a
CloudFront distribution, with S3 access locked down to CloudFront via an
Origin Access Control.

Pulumi only manages infrastructure here — it does not build or upload the
site. Deploying content is a separate step (see below).

## Prerequisites

- [Pulumi CLI](https://www.pulumi.com/docs/install/) installed
- AWS credentials available (e.g. `aws configure` / `AWS_PROFILE`)
- A Pulumi backend to store state — either [Pulumi Cloud](https://app.pulumi.com)
  (`pulumi login`) or a self-managed backend (e.g. `pulumi login s3://my-state-bucket`)

## Setup

```bash
cd infra
pnpm install

pulumi stack init dev
pulumi config set aws:region us-east-1   # or your preferred region
```

## Deploy infra

```bash
pulumi up
```

Outputs include `bucketName`, `distributionId`, `distributionDomainName`, and
`siteUrl` (the `*.cloudfront.net` URL to browse the site once content is
uploaded).

## Deploy site content

```bash
infra/scripts/deploy-site.sh            # deploys to the "production" stack
infra/scripts/deploy-site.sh <stack>    # or a specific stack
```

This builds `site/` with `pnpm run build`, syncs `site/dist/` to the bucket
from the given Pulumi stack's outputs, and invalidates the CloudFront
distribution.

## Notes

- No custom domain is wired up yet — the site is served from CloudFront's
  default `*.cloudfront.net` domain. Adding Route53 + ACM for a custom domain
  is a future enhancement.
- 403/404 responses from S3 (e.g. deep-linked SPA routes) are rewritten to
  `/index.html` with a `200` so client-side routing works.
- Tear down with `pulumi destroy` (the bucket has `forceDestroy: true`, so it
  will delete its objects too).
