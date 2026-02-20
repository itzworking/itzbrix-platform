import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import { Construct } from "constructs";

export class WorkspacesStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);

    const basePathsToProtect = ["workspaces", "workspaces-admin"];
    for (const basePath of basePathsToProtect) {
      const mainUserPoolAuthorizerId =
        this.apiGateway.addCognitoUserPoolsAuthorizer(basePath, "MainUserPool");
      this.apiGateway.setDefaultAuthorizer(basePath, mainUserPoolAuthorizerId);
    }

    this.loadLambdasFromFolderPath();
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "WorkspacesService";
  }
}
