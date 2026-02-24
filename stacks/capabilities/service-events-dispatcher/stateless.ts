import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class EventsDispatcherStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);
    this.loadLambdasFromFolderPath();

    const tableKeys: string[] = ["MainTable", "WebsitesTable"];

    const findTableStreamArn = (tableKey: string) => {
      const resources = props.configurations.resources || {};
      for (const resource of Object.values(resources)) {
        if (resource.dynamodb?.tables?.[tableKey]) {
          return resource.dynamodb?.tables?.[tableKey].tableStreamArn;
        }
      }
      return "";
    };

    /**
     * Not using events folder because we are using the same lambda for all dynamodb events
     */
    const dynamodbStreamFunction =
      this.lambda.functions["handlers--dynamodb--stream-dispatcher"];
    for (const tableKey of tableKeys) {
      const table = this.statefulResources.tables[tableKey];
      if (!table) {
        throw new Error(`Table with key ${tableKey} not found`);
      }
      const tableStreamArn = findTableStreamArn(tableKey);
      if (!tableStreamArn) {
        continue;
      }
      this.lambda.defaultLambdaRole.addToPolicy(
        new iam.PolicyStatement({
          actions: [
            "dynamodb:GetRecords",
            "dynamodb:GetShardIterator",
            "dynamodb:DescribeStream",
            "dynamodb:ListStreams",
          ],
          resources: [tableStreamArn],
        }),
      );
      new lambda.CfnEventSourceMapping(
        this,
        `${tableKey}StreamEventSourceMapping`,
        {
          eventSourceArn: tableStreamArn,
          functionName: dynamodbStreamFunction.functionArn,
          startingPosition: "TRIM_HORIZON",
        },
      );
    }
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "EventsDispatcherService";
  }
}
