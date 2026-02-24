import { OptionalProps } from "@itzworking/decorated-class";

import { WebsiteDomainOutput } from "./website-domain-output";

export class WebsiteDomainAdminOutput extends WebsiteDomainOutput {
  constructor(props?: OptionalProps<WebsiteDomainAdminOutput>) {
    super(props);
  }
}
