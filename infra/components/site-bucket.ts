import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

export interface SiteBucketArgs {
  forceDestroy?: boolean;
}

/** Private S3 bucket for the built static site: encrypted, versioned, no public access. */
export class SiteBucket extends pulumi.ComponentResource {
  public readonly bucket: aws.s3.BucketV2;

  constructor(name: string, args: SiteBucketArgs = {}, opts?: pulumi.ComponentResourceOptions) {
    super("site:infra:SiteBucket", name, {}, opts);

    const bucket = new aws.s3.BucketV2(
      `${name}-site`,
      { forceDestroy: args.forceDestroy ?? true },
      { parent: this },
    );

    new aws.s3.BucketPublicAccessBlock(
      `${name}-site-pab`,
      {
        bucket: bucket.id,
        blockPublicAcls: true,
        blockPublicPolicy: true,
        ignorePublicAcls: true,
        restrictPublicBuckets: true,
      },
      { parent: this },
    );

    new aws.s3.BucketServerSideEncryptionConfigurationV2(
      `${name}-site-sse`,
      {
        bucket: bucket.id,
        rules: [{ applyServerSideEncryptionByDefault: { sseAlgorithm: "AES256" } }],
      },
      { parent: this },
    );

    new aws.s3.BucketVersioningV2(
      `${name}-site-versioning`,
      {
        bucket: bucket.id,
        versioningConfiguration: { status: "Enabled" },
      },
      { parent: this },
    );

    this.bucket = bucket;

    this.registerOutputs({ bucket: this.bucket });
  }

  /** Locks bucket reads down to a single CloudFront distribution via its ARN. */
  public grantCloudFrontRead(
    name: string,
    distributionArn: pulumi.Input<string>,
  ): aws.s3.BucketPolicy {
    return new aws.s3.BucketPolicy(
      `${name}-site-policy`,
      {
        bucket: this.bucket.id,
        policy: pulumi.all([this.bucket.arn, distributionArn]).apply(([bucketArn, distArn]) =>
          JSON.stringify({
            Version: "2012-10-17",
            Statement: [
              {
                Sid: "AllowCloudFrontServicePrincipalReadOnly",
                Effect: "Allow",
                Principal: { Service: "cloudfront.amazonaws.com" },
                Action: "s3:GetObject",
                Resource: `${bucketArn}/*`,
                Condition: {
                  StringEquals: { "AWS:SourceArn": distArn },
                },
              },
            ],
          }),
        ),
      },
      { parent: this },
    );
  }
}
