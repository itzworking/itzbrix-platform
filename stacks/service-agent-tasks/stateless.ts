import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import { Construct } from "constructs";

export class AgentTasksStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);

    this.loadLambdasFromFolderPath();
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "AgentTasksService";
  }
}
