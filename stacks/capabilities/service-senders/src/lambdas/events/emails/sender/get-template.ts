import { getS3Object, UnexpectedError } from "@itzworking/powertools";

import { SubjectNotFoundError } from "../../../../models/errors/subject-not-found-error";
import { TemplateNotFoundError } from "../../../../models/errors/template-not-found-error";

const privateBucketName = process.env.PRIVATE_BUCKET_NAME || "";

const getTemplateFromS3 = async (key: string) => {
  try {
    return await getS3Object({
      Bucket: privateBucketName,
      Key: key,
    });
  } catch (e) {
    if (e instanceof Error && e.name === "NoSuchKey") {
      throw new TemplateNotFoundError(privateBucketName, key);
    }
    throw e;
  }
};

export const getTemplate = async ({
  templateName,
  language,
}: {
  templateName: string;
  language: string;
}) => {
  const response = await getTemplateFromS3(
    `email-templates/${templateName}/${language}.mjml`,
  );

  if (!response.Body) {
    throw new UnexpectedError("response.Body is empty");
  }

  const mjmlTemplate = await response.Body.transformToString();

  // Extract subject from MJML comment
  const subjectMatch = mjmlTemplate.match(/subject:\s*(.+)/);
  const subjectTemplate = subjectMatch ? subjectMatch[1].trim() : null;

  if (subjectTemplate === null) {
    throw new SubjectNotFoundError(templateName, language);
  }

  return {
    bodyTemplate: mjmlTemplate,
    subjectTemplate,
  };
};
