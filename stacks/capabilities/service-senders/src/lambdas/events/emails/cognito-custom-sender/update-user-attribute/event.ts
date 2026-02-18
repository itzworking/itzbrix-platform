import { EventRuleProps } from "@itzworking/cdk";
import * as events from "aws-cdk-lib/aws-events";

export const eventRuleProps: EventRuleProps = {
  eventPattern: {
    detailType: events.Match.anyOf(
      "CognitoService.CustomEmailSender_UpdateUserAttribute",
      "CustomEmailSender_VerifyUserAttribute",
    ),
  },
};
