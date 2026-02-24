import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WebsiteMessageOutput } from "./website-message-output";

export class ListWebsiteMessagesOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WebsiteMessageOutput })
  items: WebsiteMessageOutput[];

  constructor(props?: OptionalProps<ListWebsiteMessagesOutput>) {
    super(props);
  }
}
