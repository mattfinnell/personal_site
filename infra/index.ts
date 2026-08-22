import * as pulumi from "@pulumi/pulumi";
import { SiteBucket } from "./components/site-bucket";
import { SiteCdn } from "./components/site-cdn";

const config = new pulumi.Config();
const projectName = pulumi.getProject();
const stackName = pulumi.getStack();
const namePrefix = `${projectName}-${stackName}`;

// Optional: restrict CloudFront to certain geos/price class. Defaults keep cost low.
const priceClass = config.get("priceClass") ?? "PriceClass_100";

const siteBucket = new SiteBucket(namePrefix);

const siteCdn = new SiteCdn(namePrefix, {
  bucketRegionalDomainName: siteBucket.bucket.bucketRegionalDomainName,
  priceClass,
});

siteBucket.grantCloudFrontRead(namePrefix, siteCdn.distribution.arn);

export const bucketName = siteBucket.bucket.bucket;
export const distributionId = siteCdn.distribution.id;
export const distributionDomainName = siteCdn.distribution.domainName;
export const siteUrl = pulumi.interpolate`https://${siteCdn.distribution.domainName}`;
