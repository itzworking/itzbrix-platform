import { EventLambda } from "@itzworking/base-lambda";
import { logger, NotFoundError } from "@itzworking/powertools";

import { EmailSent, EmailSentHistory } from "../../../../models/email-sent";
import { EmailSentRepository } from "../../../../repositories/email-sent-repository";

import { SESMessage } from "./types";

type InputBody = SESMessage;

const getEmailSent = async (sesMessageId: string) => {
  try {
    return await EmailSentRepository.get(new EmailSent({ sesMessageId }));
  } catch (e) {
    if (e instanceof NotFoundError) {
      return null;
    }
    throw e;
  }
};

class HandleSESNotificationLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    logger.info("SES notification received", { body });

    const sesMessageId = body.mail.messageId;
    const emailSent = await getEmailSent(sesMessageId);
    if (!emailSent) {
      logger.warn("EmailSent not found for SES messageId", { sesMessageId });
      return;
    }
    logger.info("EmailSent found for SES messageId", {
      sesMessageId,
      emailSent,
    });

    const eventTimestamp = new Date();
    const eventHistoryEntry = new EmailSentHistory({
      event: body.notificationType,
      timestamp: eventTimestamp.getTime(),
      details: body,
    });

    emailSent.eventHistory = [...emailSent.eventHistory, eventHistoryEntry];

    switch (body.notificationType) {
      case "Delivery":
        emailSent.isDelivered = true;
        emailSent.deliveredAt = eventTimestamp;
        await EmailSentRepository.updateIsDelivered(emailSent);
        break;
      case "Bounce":
        emailSent.isBounced = true;
        emailSent.bouncedAt = eventTimestamp;
        await EmailSentRepository.updateIsBounced(emailSent);
        break;
      case "Complaint":
        emailSent.isComplained = true;
        emailSent.complaintAt = eventTimestamp;
        await EmailSentRepository.updateIsComplained(emailSent);
        break;
      default:
        logger.info("Unhandled notification type", {
          notificationType: body.notificationType,
        });
    }

    await EmailSentRepository.appendEventHistory(emailSent, eventHistoryEntry);

    logger.info("EmailSent updated", {
      sesMessageId,
      notificationType: body.notificationType,
    });
  }
}

export const handler = HandleSESNotificationLambda.toHandler();
