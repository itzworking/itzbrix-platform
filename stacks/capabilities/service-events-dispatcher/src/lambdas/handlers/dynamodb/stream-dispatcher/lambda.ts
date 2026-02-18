import { Duration } from "aws-cdk-lib";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";

export const lambdaFunctionProps: nodejs.NodejsFunctionProps = {
  timeout: Duration.minutes(15),
};
