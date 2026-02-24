import { OptionalProps } from "@itzworking/decorated-class";

import { WebsiteOutput } from "./website-output";

export class WebsiteAdminOutput extends WebsiteOutput {
  constructor(props?: OptionalProps<WebsiteAdminOutput>) {
    super(props);
  }
}
