import { SendEmailCommandInput } from "@aws-sdk/client-ses";
import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { SSMParameterStore } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { EmailSent } from "../../../../models/email-sent";
import { EmailSentRepository } from "../../../../repositories/email-sent-repository";

import { compileTemplates } from "./compile-templates";
import { EmailSendRequestedEventDetail } from "./event-detail";
import { getTemplate } from "./get-template";
import { sendSesEmail } from "./ses/send-ses-email";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<EmailSendRequestedEventDetail>
>;

const getFromEmail = async () => {
  return SSMParameterStore.requireParameter("/notifications/email/from-email");
};

class HandleEmailSendRequestedLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const language = body.detail.data.language || "en";
    const templateName = body.detail.data.templateName;
    const templateData = body.detail.data.templateData || {};

    const source = body.detail.data.fromEmail
      ? body.detail.data.fromName
        ? `${body.detail.data.fromName} <${body.detail.data.fromName}>`
        : body.detail.data.fromEmail
      : await getFromEmail();

    const emailMatch = source.match(/<([^>]+)>|(\S+@\S+)/);
    const senderEmail = emailMatch ? emailMatch[1] || emailMatch[2] : "";

    const { subjectTemplate, bodyTemplate } = await getTemplate({
      templateName,
      language,
    });

    const { subject, html, text } = await compileTemplates({
      subjectTemplate,
      bodyTemplate,
      data: templateData,
    });

    const sesInput: SendEmailCommandInput = {
      ConfigurationSetName: "email-events",
      Source: source,
      ReplyToAddresses: body.detail.data.replyToAddresses,
      Destination: {
        ToAddresses: [body.detail.data.to],
        CcAddresses: body.detail.data.cc,
        BccAddresses: body.detail.data.bcc,
      },
      Message: {
        Subject: {
          Charset: "UTF-8",
          Data: subject,
        },
        Body: {
          Html: {
            Charset: "UTF-8",
            Data: html,
          },
          Text: {
            Charset: "UTF-8",
            Data: text,
          },
        },
      },
      Tags: body.detail.data.tags
        ? Object.entries(body.detail.data.tags).map(([Name, Value]) => ({
            Name,
            Value,
          }))
        : undefined,
    };
    const sesResponse = await sendSesEmail(sesInput);
    const emailSent = new EmailSent({
      templateName,
      templateData,
      sesMessageId: sesResponse.MessageId,
      sesInput,
      emailType: body.detail.data.emailType,
      senderEmail,
      recipientEmail: body.detail.data.to,
      language,
      triggerUserId: body.detail.data.triggerUserId,
      receiverUserId: body.detail.data.receiverUserId,
      isSent: true,
      sentAt: new Date(),
    });
    await EmailSentRepository.insert(emailSent);
  }
}

export const handler = HandleEmailSendRequestedLambda.toHandler();
