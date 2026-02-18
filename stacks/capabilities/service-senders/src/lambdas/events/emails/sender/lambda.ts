import { LambdaFunctionProps } from "@itzworking/cdk";
import { Duration } from "aws-cdk-lib";

export const lambdaFunctionProps: LambdaFunctionProps = {
  timeout: Duration.minutes(10),
  layerArns: [
    "arn:aws:lambda:eu-west-1:211125293987:layer:ITzWorkingEmailLibs:1",
  ],
  bundling: {
    externalModules: ["mjml", "handlebars", "html-to-text"],
  },
};
