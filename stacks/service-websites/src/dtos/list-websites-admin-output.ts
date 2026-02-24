import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WebsiteAdminOutput } from "./website-admin-output";

export class ListWebsitesAdminOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WebsiteAdminOutput })
  items: WebsiteAdminOutput[];

  constructor(props?: OptionalProps<ListWebsitesAdminOutput>) {
    super(props);
  }
}
