import { SingleTableRepository } from "@itzworking/single-table";

import { EmailSent, EmailSentHistory } from "../models/email-sent";

class EmailSentRepositoryClass extends SingleTableRepository<EmailSent> {
  override readonly tableName = process.env.EMAILS_TABLE_NAME || "";

  async updateIsDelivered(item: EmailSent) {
    return await this.update(item, {
      attributes: ["isDelivered", "deliveredAt"],
    });
  }

  async updateIsBounced(item: EmailSent) {
    return await this.update(item, {
      attributes: ["isBounced", "bouncedAt"],
    });
  }

  async updateIsComplained(item: EmailSent) {
    return await this.update(item, {
      attributes: ["isComplained", "complaintAt"],
    });
  }

  async appendEventHistory(item: EmailSent, event: EmailSentHistory) {
    await this.update(item, {
      input: {
        ReturnValues: "NONE",
        UpdateExpression:
          "SET #eventHistory = list_append(if_not_exists(#eventHistory, :empty_list), :new_events)",
        ExpressionAttributeNames: {
          "#eventHistory": "eventHistory",
        },
        ExpressionAttributeValues: {
          ":new_events": [event],
          ":empty_list": [],
        },
      },
    });
  }
}

export const EmailSentRepository = new EmailSentRepositoryClass();
