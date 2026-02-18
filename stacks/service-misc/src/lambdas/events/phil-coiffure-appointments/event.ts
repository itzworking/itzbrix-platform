import { EventRuleProps } from "@itzworking/cdk";
import * as events from "aws-cdk-lib/aws-events";

export const eventRuleProps: EventRuleProps = {
  schedule: events.Schedule.cron({
    minute: "31",
    hour: "13",
    month: "*",
    year: "*",
    weekDay: "MON,WED,FRI",
  }),
};
