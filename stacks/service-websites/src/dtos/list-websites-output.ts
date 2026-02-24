import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WebsiteOutput } from "./website-output";

export class ListWebsitesOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WebsiteOutput })
  items: WebsiteOutput[];

  constructor(props?: OptionalProps<ListWebsitesOutput>) {
    super(props);
  }
}
