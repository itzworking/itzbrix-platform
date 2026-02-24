import { LambdaFunctionProps } from "@itzworking/cdk";
import { Duration } from "aws-cdk-lib";

export const lambdaFunctionProps: LambdaFunctionProps = {
  timeout: Duration.minutes(15),
};
