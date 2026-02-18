import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

import { BillingAlarmsConstructor } from "./billing-alarms-constructor";
import { LambdaInAlarmConstructor } from "./lambda-in-alarm-constructor";
import { SESAlarmsConstructor } from "./ses-alarms-constructor";

const alarmEmail = "julien+alarm@omeeq.com";

export class MonitoringStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);

    this.lambda.defaultLambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "cloudwatch:GetMetricStatistics",
          "cloudwatch:ListMetrics",
          "cloudwatch:PutMetricAlarm",
          "cloudwatch:DescribeAlarms",
          "cloudwatch:DeleteAlarms",
          "cloudwatch:ListTagsForResource",
          "apigateway:GET",
          "lambda:GetFunction",
          "logs:describeLogStreams",
          "logs:getLogEvents",
        ],
        resources: ["*"],
      }),
    );
    this.loadLambdasFromFolderPath();

    new LambdaInAlarmConstructor(this, "LambdaInAlarmConstructor", {
      alarmEmail,
      lambdaInAlarmFunction:
        this.lambda.functions["events--alarms--lambda--in-alarm"],
    });

    // new APIGatewayAlarmsConstructor(this, "APIGatewayAlarmsConstructor", {
    //   alarmEmail,
    //   lambdaCleanupAlarmsFunction:
    //     this.lambda.functions[
    //       "events--alarms--apigateway--5xx--cleanup-alarms"
    //     ],
    //   lambdaCreateAlarmsFunction:
    //     this.lambda.functions["events--alarms--apigateway--5xx--create-alarms"],
    //   lambdaInAlarmFunction:
    //     this.lambda.functions["events--alarms--apigateway--5xx--in-alarm"],
    // });

    new BillingAlarmsConstructor(this, "BillingAlarmsConstructor", {
      alarmEmail,
      billingInAlarmFunction:
        this.lambda.functions["events--alarms--billing--in-alarm"],
      billingThresholds: [10, 50],
    });

    new SESAlarmsConstructor(this, "SESAlarmsConstructor", {
      alarmEmail,
      sesInAlarmFunction:
        this.lambda.functions["events--alarms--ses--in-alarm"],
      bounceRateThreshold: 0.04, // 4% bounce rate threshold
      complaintRateThreshold: 0.0008, // 0.08% complaint rate threshold
    });
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "MonitoringService";
  }
}
