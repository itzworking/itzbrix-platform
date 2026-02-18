import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigwv2Integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import * as route53Targets from "aws-cdk-lib/aws-route53-targets";
import { Construct } from "constructs";

export class WebSocketsStatelessStack extends StatelessStack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);
    const basePathsToProtect = ["ws"];
    for (const basePath of basePathsToProtect) {
      const mainUserPoolAuthorizerId =
        this.apiGateway.addCognitoUserPoolsAuthorizer(basePath, "MainUserPool");
      this.apiGateway.setDefaultAuthorizer(basePath, mainUserPoolAuthorizerId);
    }
    this.loadLambdasFromFolderPath();

    const domainName = `ws.${props.configurations.core.domainName}`;

    const hostedZone = route53.HostedZone.fromLookup(this, "HostedZone", {
      domainName: props.configurations.core.hostedZoneDomainName,
    });

    const webSocketApi = new apigwv2.WebSocketApi(
      this,
      `${props.configurations.applicationName}_WebSocketApi`,
      {
        description: domainName,
        connectRouteOptions: {
          integration: new apigwv2Integrations.WebSocketLambdaIntegration(
            "ConnectIntegration",
            this.lambda.functions["handlers--ws--routes--connect"],
          ),
        },
        defaultRouteOptions: {
          integration: new apigwv2Integrations.WebSocketLambdaIntegration(
            "DefaultRouteIntegration",
            this.lambda.functions["handlers--ws--routes--default"],
          ),
        },
        disconnectRouteOptions: {
          integration: new apigwv2Integrations.WebSocketLambdaIntegration(
            "DisconnectIntegration",
            this.lambda.functions["handlers--ws--routes--disconnect"],
          ),
        },
      },
    );

    const findRegionalCertificateArn = () => {
      const resources = props.configurations.resources || {};
      for (const resource of Object.values(resources)) {
        if (resource.acm?.certificates?.["RegionalCertificate"]) {
          return resource.acm?.certificates?.["RegionalCertificate"]
            .certificateArn;
        }
      }
      return "";
    };

    const certificate = acm.Certificate.fromCertificateArn(
      this,
      "RegionalCertificate",
      findRegionalCertificateArn(),
    );
    const webSocketDomain = new apigwv2.DomainName(this, "WebSocketDomain", {
      domainName,
      certificate,
    });

    new apigwv2.WebSocketStage(this, "WebSocketApiStage", {
      stageName: "prod",
      webSocketApi,
      domainMapping: {
        domainName: webSocketDomain,
      },
      autoDeploy: true,
    });

    new route53.ARecord(this, "WebSocketAliasRecord", {
      zone: hostedZone,
      recordName: domainName,
      target: route53.RecordTarget.fromAlias(
        new route53Targets.ApiGatewayv2DomainProperties(
          webSocketDomain.regionalDomainName,
          webSocketDomain.regionalHostedZoneId,
        ),
      ),
    });
  }

  getLambdasFolderPath(): string {
    return `${__dirname}/src/lambdas`;
  }

  getServiceName(): string {
    return "WebSocketsService";
  }
}
