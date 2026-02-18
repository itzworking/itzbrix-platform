import { Duration } from "aws-cdk-lib";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatchActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { Construct } from "constructs";

interface LambdaInAlarmConstructorProps {
  alarmEmail?: string;
  lambdaInAlarmFunction: nodejs.NodejsFunction;
}

export class LambdaInAlarmConstructor extends Construct {
  constructor(
    scope: Construct,
    id: string,
    props: LambdaInAlarmConstructorProps,
  ) {
    super(scope, id);

    const lambdaErrorsMetric = new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Errors",
      period: Duration.minutes(5),
      statistic: cloudwatch.Stats.SUM,
    });

    const lambdaErrorsAlarm = lambdaErrorsMetric.createAlarm(this, "Alarm", {
      alarmName: "Lambda Errors Alarm",
      alarmDescription:
        "Monitors Lambda function errors and triggers notifications when any errors occur within a 5-minute period",
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      threshold: 0,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    const alarmsSnsTopic = new sns.Topic(this, "SnsTopic");
    alarmsSnsTopic.addSubscription(
      new snsSubscriptions.LambdaSubscription(props.lambdaInAlarmFunction),
    );
    if (props.alarmEmail) {
      alarmsSnsTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alarmEmail),
      );
    }

    lambdaErrorsAlarm.addAlarmAction(
      new cloudwatchActions.SnsAction(alarmsSnsTopic),
    );
  }
}
