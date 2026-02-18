import { Duration } from "aws-cdk-lib";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatchActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { Construct } from "constructs";

interface SESAlarmsConstructorProps {
  alarmEmail?: string;
  sesInAlarmFunction: nodejs.NodejsFunction;
  bounceRateThreshold?: number;
  complaintRateThreshold?: number;
}

export class SESAlarmsConstructor extends Construct {
  constructor(scope: Construct, id: string, props: SESAlarmsConstructorProps) {
    super(scope, id);

    const bounceThreshold = props.bounceRateThreshold ?? 0.04; // 4%
    const complaintThreshold = props.complaintRateThreshold ?? 0.0008; // 0.08%

    const alarmsSnsTopic = new sns.Topic(this, "SnsTopic");
    alarmsSnsTopic.addSubscription(
      new snsSubscriptions.LambdaSubscription(props.sesInAlarmFunction),
    );
    if (props.alarmEmail) {
      alarmsSnsTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alarmEmail),
      );
    }

    // SES Bounce Rate Alarm
    const bounceRateAlarm = new cloudwatch.Alarm(this, "SESBounceRateAlarm", {
      alarmName: "SES High Bounce Rate",
      alarmDescription: `Alert when SES bounce rate exceeds ${
        bounceThreshold * 100
      }%`,
      metric: new cloudwatch.Metric({
        namespace: "AWS/SES",
        metricName: "Bounce",
        statistic: "Sum",
        period: Duration.minutes(15),
      }),
      threshold: bounceThreshold,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: 2,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    bounceRateAlarm.addAlarmAction(
      new cloudwatchActions.SnsAction(alarmsSnsTopic),
    );

    // SES Complaint Rate Alarm
    const complaintRateAlarm = new cloudwatch.Alarm(
      this,
      "SESComplaintRateAlarm",
      {
        alarmName: "SES High Complaint Rate",
        alarmDescription: `Alert when SES complaint rate exceeds ${
          complaintThreshold * 100
        }%`,
        metric: new cloudwatch.Metric({
          namespace: "AWS/SES",
          metricName: "Complaint",
          statistic: "Sum",
          period: Duration.minutes(15),
        }),
        threshold: complaintThreshold,
        comparisonOperator:
          cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
        evaluationPeriods: 2,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      },
    );

    complaintRateAlarm.addAlarmAction(
      new cloudwatchActions.SnsAction(alarmsSnsTopic),
    );
  }
}
