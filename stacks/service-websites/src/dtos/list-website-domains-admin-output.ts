import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WebsiteDomainAdminOutput } from "./website-domain-admin-output";

export class ListWebsiteDomainsAdminOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WebsiteDomainAdminOutput })
  items: WebsiteDomainAdminOutput[];

  constructor(props?: OptionalProps<ListWebsiteDomainsAdminOutput>) {
    super(props);
  }
}
