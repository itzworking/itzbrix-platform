import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WebsiteDomainOutput } from "./website-domain-output";

export class ListWebsiteDomainsOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WebsiteDomainOutput })
  items: WebsiteDomainOutput[];

  constructor(props?: OptionalProps<ListWebsiteDomainsOutput>) {
    super(props);
  }
}
