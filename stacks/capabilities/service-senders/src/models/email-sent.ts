/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";
import {
  Entity,
  GSI1,
  GSI2,
  GSI3,
  Index,
  SingleTableItem,
} from "@itzworking/single-table";

export class EmailSentHistory extends DecoratedClass {
  @Attribute(AttributeType.String)
  event: string;

  @Attribute(AttributeType.Integer)
  timestamp: number;

  @Attribute(AttributeType.Object)
  details: any;

  constructor(props?: OptionalProps<EmailSentHistory>) {
    super(props);
  }
}

@Entity("EmailSent")
@Index({
  PK: ["EMAIL_SENT", "sesMessageId"],
  SK: ["EMAIL_SENT", "sesMessageId"],
})
@GSI1({
  PK: ["EMAIL_SENT"],
  SK: ["", "timestamp"],
})
@GSI2({
  PK: ["EMAIL_SENT", "recipientEmail"],
  SK: ["", "timestamp"],
})
@GSI3({
  PK: ["USER", "receiverUserId", "EMAIL_SENT"],
  SK: ["", "timestamp"],
})
export class EmailSent extends SingleTableItem {
  @Attribute(AttributeType.Integer)
  timestamp: number;

  @Attribute(AttributeType.String)
  templateName: string;

  @Attribute(AttributeType.String)
  sesMessageId: string;

  @Attribute(AttributeType.Object)
  sesInput: Record<string, any>;

  @Attribute(AttributeType.String)
  emailType: string;

  @Attribute(AttributeType.String)
  senderEmail: string;

  @Attribute(AttributeType.String)
  recipientEmail: string;

  @Attribute(AttributeType.String)
  language: string;

  @Attribute(AttributeType.String)
  triggerUserId?: string;

  @Attribute(AttributeType.String)
  receiverUserId?: string;

  @Attribute(AttributeType.Boolean)
  isSent: boolean;

  @Attribute(AttributeType.Boolean)
  isDelivered: boolean;

  @Attribute(AttributeType.Boolean)
  isBounced: boolean;

  @Attribute(AttributeType.Boolean)
  isComplained: boolean;

  @Attribute(AttributeType.Date)
  sentAt: Date;

  @Attribute(AttributeType.Date)
  deliveredAt?: Date;

  @Attribute(AttributeType.Date)
  bouncedAt?: Date;

  @Attribute(AttributeType.Date)
  complaintAt?: Date;

  @Attribute(AttributeType.List, { nestedType: EmailSentHistory })
  eventHistory: EmailSentHistory[];

  @Attribute(AttributeType.Integer)
  ttl: number;

  constructor(props?: OptionalProps<EmailSent>) {
    super(props);
    this.id = props?.sesMessageId ?? "";
    this.timestamp = this.createdAt.getTime();
    if (!props?.sentAt) {
      this.sentAt = new Date();
    }
    if (!props?.eventHistory) {
      this.eventHistory = [];
    }
    if (!props?.isSent) {
      this.isSent = false;
    }
    if (!props?.isDelivered) {
      this.isDelivered = false;
    }
    if (!props?.isBounced) {
      this.isBounced = false;
    }
    if (!props?.isComplained) {
      this.isComplained = false;
    }
    if (props?.ttl) {
      const nextTtl = new Date(this.createdAt);
      nextTtl.setMonth(nextTtl.getMonth() + 6);
      this.ttl = Math.floor(nextTtl.getTime() / 1000);
    }
  }
}
