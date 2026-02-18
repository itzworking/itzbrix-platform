import { InternalServerError } from "@itzworking/powertools";

export class TemplateNotFoundError extends InternalServerError {
  constructor(bucketName: string, key: string) {
    super(`Template not found in S3 location: s3://${bucketName}/${key}`);
  }
}
