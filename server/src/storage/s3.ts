import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { env } from "../env.js";

export type BucketAdapter = {
  put(
    key: string,
    body: Uint8Array | Buffer,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<void>;
  delete(key: string): Promise<void>;
};

export function createS3Bucket(): BucketAdapter | null {
  const { endpoint, region, accessKeyId, secretAccessKey, bucket } = env.storage;
  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !bucket) return null;

  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  return {
    async put(key, body, options) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: options?.httpMetadata?.contentType,
        }),
      );
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}
