import { EventsManager } from "@itzworking/events-manager";
import { getContext } from "@itzworking/powertools";

import { EmailSendRequestedEventDetail } from "../../lambdas/events/emails/sender/event-detail";
import { EmailDataObject } from "../../models/email-data-object";

export interface SendEmailInput {
  // Recipients
  to: string;
  cc?: string[];
  bcc?: string[];

  templateName: string;
  templateData?: Record<string, EmailDataObject>;

  // Email categorization
  emailType?: string;
  language?: string;

  // Tracking context
  triggerUserId?: string; // who initiated this email
  receiverUserId?: string; // target user if known

  // Optional sender override
  fromEmail?: string;
  fromName?: string;

  // SES specific
  replyToAddresses?: string[];
  tags?: Record<string, string>; // for SES message tagging
}

const getUserContext = () => {
  try {
    return getContext()?.user;
  } catch {
    return undefined;
  }
};

export const sendEmail = async (input: SendEmailInput) => {
  const language = input.language ?? getUserContext()?.locale;
  const triggerUserId = input.triggerUserId ?? getUserContext()?.id;
  const emailType = input.emailType ?? input.templateName;

  await EventsManager.publishEvent(
    EmailSendRequestedEventDetail,
    "Email.SendRequested",
    new EmailSendRequestedEventDetail({
      ...input,
      triggerUserId,
      language,
      emailType,
    }),
  );
};
