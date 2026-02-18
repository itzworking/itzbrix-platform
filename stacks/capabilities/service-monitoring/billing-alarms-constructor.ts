import { Duration, Stack } from "aws-cdk-lib";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatchActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { Construct } from "constructs";

interface BillingAlarmsConstructorProps {
  alarmEmail?: string;
  billingInAlarmFunction: nodejs.NodejsFunction;
  billingThresholds: number[];
}

export class BillingAlarmsConstructor extends Construct {
  constructor(
    scope: Construct,
    id: string,
    props: BillingAlarmsConstructorProps,
  ) {
    super(scope, id);

    const billingScope = this.billingScope();

    const alarmsSnsTopic = new sns.Topic(billingScope, "SnsTopic");
    alarmsSnsTopic.addSubscription(
      new snsSubscriptions.LambdaSubscription(props.billingInAlarmFunction),
    );
    if (props.alarmEmail) {
      alarmsSnsTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alarmEmail),
      );
    }

    for (const billingThreshold of props.billingThresholds) {
      const billingAlarm = new cloudwatch.Alarm(
        billingScope,
        `BillingAlarm${billingThreshold}`,
        {
          alarmName: `AWS Billing Alarm ($${billingThreshold})`,
          alarmDescription: `Alert when estimated AWS charges exceed $${billingThreshold}`,
          metric: new cloudwatch.Metric({
            namespace: "AWS/Billing",
            metricName: "EstimatedCharges",
            dimensionsMap: {
              Currency: "USD",
            },
            statistic: "Maximum",
            period: Duration.hours(6),
          }),
          threshold: billingThreshold,
          comparisonOperator:
            cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
          evaluationPeriods: 1,
          treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        },
      );

      billingAlarm.addAlarmAction(
        new cloudwatchActions.SnsAction(alarmsSnsTopic),
      );
    }
  }

  private billingScope(): Construct {
    const stack = Stack.of(this);
    const parent = stack.node.scope;
    if (!parent) {
      throw new Error(
        `Stack ${stack.stackId} must be created in the scope of an App or Stage`,
      );
    }
    if (stack.region !== "us-east-1") {
      const stackId = `billing-alarms-stack-${stack.node.addr}`;
      const billingStack = parent.node.tryFindChild(stackId) as Stack;
      return (
        billingStack ??
        new Stack(parent, stackId, {
          env: { region: "us-east-1", account: stack.account },
          description: `Billing alarms stack created by ${stack.stackName}`,
        })
      );
    }
    return this;
  }
}
