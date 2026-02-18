import { Duration } from "aws-cdk-lib";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as sqs from "aws-cdk-lib/aws-sqs";

export const sqsQueueProps: sqs.QueueProps = {
  visibilityTimeout: Duration.minutes(10),
  retentionPeriod: Duration.days(14),
};

export const lambdaSqsEventSourceProps: lambdaEventSources.SqsEventSourceProps =
  {
    batchSize: 10,
    // maxBatchingWindow: Duration.seconds(10),
  };
