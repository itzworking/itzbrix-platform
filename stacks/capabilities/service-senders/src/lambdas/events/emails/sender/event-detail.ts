import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { EmailDataObject } from "../../../../models/email-data-object";
import { SendEmailInput } from "../../../../services/emails/send-email";

export class EmailSendRequestedEventDetail
  extends DecoratedClass
  implements SendEmailInput
{
  @Attribute(AttributeType.String)
  to: string;

  @Attribute(AttributeType.List)
  cc?: string[];

  @Attribute(AttributeType.List)
  bcc?: string[];

  @Attribute(AttributeType.String)
  templateName: string;

  @Attribute(AttributeType.Object)
  templateData?: Record<string, EmailDataObject>;

  @Attribute(AttributeType.String)
  emailType: string;

  @Attribute(AttributeType.String)
  language?: string;

  @Attribute(AttributeType.String)
  triggerUserId?: string;

  @Attribute(AttributeType.String)
  receiverUserId?: string;

  @Attribute(AttributeType.String)
  fromEmail?: string;

  @Attribute(AttributeType.String)
  fromName?: string;

  @Attribute(AttributeType.List)
  replyToAddresses?: string[];

  @Attribute(AttributeType.Object)
  tags?: Record<string, string>;

  constructor(props: OptionalProps<EmailSendRequestedEventDetail>) {
    super(props);
  }
}
