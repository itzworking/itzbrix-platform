#!/usr/bin/env node
import { loadConfigurations, StatelessStackProps } from "@itzworking/cdk";
import * as cdk from "aws-cdk-lib";

import { EventsDispatcherStatelessStack } from "../stacks/capabilities/service-events-dispatcher/stateless";
import { MonitoringStatelessStack } from "../stacks/capabilities/service-monitoring/stateless";
import { SendersStatelessStack } from "../stacks/capabilities/service-senders/stateless";
import { AthenaStatelessStack } from "../stacks/service-athena/stateless";
import { ExternalAccountsStatelessStack } from "../stacks/service-external-accounts/stateless";
import { MiscStatelessStack } from "../stacks/service-misc/stateless";

(async () => {
  const applicationName = "ITzJulien";
  const configurations = await loadConfigurations(applicationName);

  const app = new cdk.App();

  const region =
    process.env.CDK_DEPLOY_REGION || process.env.CDK_DEFAULT_REGION;
  const defaultStatelessStackProps: StatelessStackProps = {
    env: {
      account:
        process.env.CDK_DEPLOY_ACCOUNT || process.env.CDK_DEFAULT_ACCOUNT,
      region,
    },
    configurations,
    useExperimentalImport: true,
    statefulDependencies: {
      [`${applicationName}Core`]: "*",
      [`${applicationName}Stateful`]: "*",
    },
  };

  new MonitoringStatelessStack(app, `${applicationName}MonitoringStateless`, {
    description: "Monitoring: stateless services",
    ...defaultStatelessStackProps,
    crossRegionReferences: region !== "us-east-1",
  });

  new EventsDispatcherStatelessStack(
    app,
    `${applicationName}EventsDispatcherStateless`,
    {
      description: "EventsDispatcher: stateless services",
      ...defaultStatelessStackProps,
    },
  );

  new SendersStatelessStack(app, `${applicationName}SendersStateless`, {
    description: "Senders: stateless services",
    ...defaultStatelessStackProps,
  });

  new MiscStatelessStack(app, `${applicationName}MiscStateless`, {
    description: "Misc: stateless services",
    ...defaultStatelessStackProps,
  });

  new AthenaStatelessStack(app, `${applicationName}AthenaStateless`, {
    description: "Athena: stateless services",
    ...defaultStatelessStackProps,
  });

  new ExternalAccountsStatelessStack(
    app,
    `${applicationName}ExternalAccountsStateless`,
    {
      description: "ExternalAccounts: stateless services",
      ...defaultStatelessStackProps,
    },
  );
})();
