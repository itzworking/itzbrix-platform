import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

export class WebsitesStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);

    const basePathsToProtect = [
      "blueprints",
      "blueprints-admin",
      "certificates",
      "certificates-admin",
      "websites",
      "websites-admin",
      "domains-admin",
    ];
    for (const basePath of basePathsToProtect) {
      const mainUserPoolAuthorizerId =
        this.apiGateway.addCognitoUserPoolsAuthorizer(basePath, "MainUserPool");
      this.apiGateway.setDefaultAuthorizer(basePath, mainUserPoolAuthorizerId);
    }

    this.lambda.defaultLambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "cloudfront:CreateDistributionTenant",
          "cloudfront:CreateInvalidationForDistributionTenant",
          "cloudfront:GetDistributionTenant",
          "cloudfront:UpdateDistributionTenant",
          "cloudfront:ListConnectionGroups",
          "cloudfront:GetConnectionGroup",
        ],
        resources: ["*"],
      }),
    );

    this.lambda.defaultLambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "acm:RequestCertificate",
          "acm:DescribeCertificate",
          "acm:DeleteCertificate",
          "acm:ListCertificates",
        ],
        resources: ["*"],
      }),
    );

    this.loadLambdasFromFolderPath();
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "WebsitesService";
  }
}
