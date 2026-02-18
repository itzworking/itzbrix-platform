// SES notification types
export interface SESMessage {
  notificationType:
    | "Bounce"
    | "Complaint"
    | "Delivery"
    | "Send"
    | "Reject"
    | "Open"
    | "Click";
  mail: SESMail;
  bounce?: SESBounce;
  complaint?: SESComplaint;
  delivery?: SESDelivery;
}

interface SESMail {
  timestamp: string;
  source: string;
  sourceArn: string;
  sendingAccountId: string;
  messageId: string;
  destination: string[];
  headersTruncated: boolean;
  headers: Array<{ name: string; value: string }>;
  commonHeaders: {
    from: string[];
    to: string[];
    messageId: string;
    subject: string;
  };
}

interface SESBounce {
  bounceType: "Undetermined" | "Permanent" | "Transient";
  bounceSubType: string;
  bouncedRecipients: Array<{
    emailAddress: string;
    action?: string;
    status?: string;
    diagnosticCode?: string;
  }>;
  timestamp: string;
  feedbackId: string;
  remoteMtaIp?: string;
  reportingMTA?: string;
}

interface SESComplaint {
  complainedRecipients: Array<{
    emailAddress: string;
  }>;
  timestamp: string;
  feedbackId: string;
  userAgent?: string;
  complaintFeedbackType?: string;
  arrivalDate?: string;
}

interface SESDelivery {
  timestamp: string;
  processingTimeMillis: number;
  recipients: string[];
  smtpResponse: string;
  remoteMtaIp: string;
  reportingMTA: string;
}
