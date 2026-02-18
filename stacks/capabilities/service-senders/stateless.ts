import * as path from "path";

import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3Deployment from "aws-cdk-lib/aws-s3-deployment";
import * as ses from "aws-cdk-lib/aws-ses";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { Construct } from "constructs";

export class SendersStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);

    const emailConfigSet = new ses.ConfigurationSet(this, "EmailConfigSet", {
      configurationSetName: "email-events",
      suppressionReasons: ses.SuppressionReasons.BOUNCES_AND_COMPLAINTS,
    });
    const sesEventsTopic = new sns.Topic(this, "SESEventsTopic");
    emailConfigSet.addEventDestination("AllSESEvents", {
      destination: ses.EventDestination.snsTopic(sesEventsTopic),
      events: [
        ses.EmailSendingEvent.SEND,
        ses.EmailSendingEvent.REJECT,
        ses.EmailSendingEvent.BOUNCE,
        ses.EmailSendingEvent.COMPLAINT,
        ses.EmailSendingEvent.DELIVERY,
        // ses.EmailSendingEvent.OPEN,
        // ses.EmailSendingEvent.CLICK,
        ses.EmailSendingEvent.RENDERING_FAILURE,
        ses.EmailSendingEvent.DELIVERY_DELAY,
        // ses.EmailSendingEvent.SUBSCRIPTION,
      ],
    });

    this.lambda.defaultLambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "ses:GetTemplate",
          "ses:SendEmail",
          "ses:SendRawEmail",
          "ses:SendTemplatedEmail",
          "ses:SendBulkTemplatedEmail",
          "ses:GetSendQuota",
          "ses:GetSendStatistics",
        ],
        resources: ["*"],
      }),
    );
    this.loadLambdasFromFolderPath();

    sesEventsTopic.addSubscription(
      new snsSubscriptions.LambdaSubscription(
        this.lambda.functions["events--emails--notification"],
      ),
    );

    const privateBucket = this.statefulResources.buckets["PrivateBucket"];
    new s3Deployment.BucketDeployment(this, "DeployEmailTemplates128", {
      sources: [
        s3Deployment.Source.asset(path.join(__dirname, "templates", "emails")),
      ],
      destinationBucket: privateBucket,
      memoryLimit: 128,
      destinationKeyPrefix: "email-templates",
    });
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "SendersService";
  }
}
