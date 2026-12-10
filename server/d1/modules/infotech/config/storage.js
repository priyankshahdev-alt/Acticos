import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { env } from './env.js';

const { endpoint, region, accessKeyId, secretAccessKey, bucket } = env.storage;

export const storageConfigured = Boolean(
  endpoint && region && accessKeyId && secretAccessKey && bucket
);

const s3 = storageConfigured
  ? new S3Client({
      region,
      endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    })
  : null;

export async function putObject(key, body, contentType) {
  if (!s3) throw new Error('Object Storage is not configured.');
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return { key, bucket };
}

export async function getObject(key) {
  if (!s3) throw new Error('Object Storage is not configured.');
  const result = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  return {
    body: result.Body,
    contentType: result.ContentType || 'application/octet-stream',
    contentLength: result.ContentLength,
  };
}
