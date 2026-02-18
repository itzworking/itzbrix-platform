import { CustomResource } from "aws-cdk-lib";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import * as cr from "aws-cdk-lib/custom-resources";
import { Construct } from "constructs";

interface APIGatewayAlarmsConstructorProps {
  alarmEmail?: string;
  lambdaCleanupAlarmsFunction: nodejs.NodejsFunction;
  lambdaCreateAlarmsFunction: nodejs.NodejsFunction;
  lambdaInAlarmFunction: nodejs.NodejsFunction;
}

export class APIGatewayAlarmsConstructor extends Construct {
  constructor(
    scope: Construct,
    id: string,
    props: APIGatewayAlarmsConstructorProps,
  ) {
    super(scope, id);

    const alarmsSnsTopic = new sns.Topic(this, "SnsTopic");

    props.lambdaCreateAlarmsFunction.addEnvironment(
      "SNS_TOPIC_ARN",
      alarmsSnsTopic.topicArn,
    );

    alarmsSnsTopic.addSubscription(
      new snsSubscriptions.LambdaSubscription(props.lambdaInAlarmFunction),
    );
    if (props.alarmEmail) {
      alarmsSnsTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alarmEmail),
      );
    }

    new cr.Provider(this, "CleanupAlarmsProvider", {
      onEventHandler: props.lambdaCleanupAlarmsFunction,
    });
    new CustomResource(this, "CleanupAlarmsResource", {
      serviceToken: props.lambdaCleanupAlarmsFunction.functionArn,
    });
  }
}
