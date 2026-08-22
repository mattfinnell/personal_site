import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

export interface SiteCdnArgs {
  bucketRegionalDomainName: pulumi.Input<string>;
  priceClass?: string;
}

/**
 * CloudFront distribution fronting the site bucket via an Origin Access
 * Control, with SPA-friendly 403/404 -> /index.html rewrites.
 */
export class SiteCdn extends pulumi.ComponentResource {
  public readonly oac: aws.cloudfront.OriginAccessControl;
  public readonly distribution: aws.cloudfront.Distribution;

  constructor(name: string, args: SiteCdnArgs, opts?: pulumi.ComponentResourceOptions) {
    super("site:infra:SiteCdn", name, {}, opts);

    const oac = new aws.cloudfront.OriginAccessControl(
      `${name}-oac`,
      {
        originAccessControlOriginType: "s3",
        signingBehavior: "always",
        signingProtocol: "sigv4",
      },
      { parent: this },
    );

    const originId = "site-bucket-origin";

    const distribution = new aws.cloudfront.Distribution(
      `${name}-cdn`,
      {
        enabled: true,
        isIpv6Enabled: true,
        defaultRootObject: "index.html",
        priceClass: args.priceClass ?? "PriceClass_100",
        origins: [
          {
            originId,
            domainName: args.bucketRegionalDomainName,
            originAccessControlId: oac.id,
          },
        ],
        defaultCacheBehavior: {
          targetOriginId: originId,
          viewerProtocolPolicy: "redirect-to-https",
          allowedMethods: ["GET", "HEAD"],
          cachedMethods: ["GET", "HEAD"],
          compress: true,
          forwardedValues: {
            queryString: false,
            cookies: { forward: "none" },
          },
          minTtl: 0,
          defaultTtl: 3600,
          maxTtl: 86400,
        },
        // React SPA client-side routing: serve index.html for paths S3 doesn't have.
        customErrorResponses: [
          { errorCode: 403, responseCode: 200, responsePagePath: "/index.html" },
          { errorCode: 404, responseCode: 200, responsePagePath: "/index.html" },
        ],
        restrictions: {
          geoRestriction: {
            restrictionType: "none",
          },
        },
        viewerCertificate: {
          cloudfrontDefaultCertificate: true,
        },
      },
      { parent: this },
    );

    this.oac = oac;
    this.distribution = distribution;

    this.registerOutputs({ oac: this.oac, distribution: this.distribution });
  }
}
