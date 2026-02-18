import { InternalServerError } from "@itzworking/powertools";

export class SubjectNotFoundError extends InternalServerError {
  constructor(templateName: string, language: string) {
    super(
      `Subject not found in template: ${templateName} for language: ${language}`,
    );
  }
}
