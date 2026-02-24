import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("WebsiteMessage")
@Index({
  PK: ["WEBSITE", "websiteId"],
  SK: ["WEBSITE_MESSAGE", "id"],
})
export class WebsiteMessage extends SingleTableItem {
  @Attribute(AttributeType.String)
  websiteId: string;

  @Attribute(AttributeType.String)
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

  @Attribute(AttributeType.String)
  role: "user" | "assistant" | "system";

  @Attribute(AttributeType.String)
  content: string;

  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  files: string[];

  @Attribute(AttributeType.String)
  parentMessageId?: string;

  constructor(props?: OptionalProps<WebsiteMessage>) {
    super(props);
  }
}
