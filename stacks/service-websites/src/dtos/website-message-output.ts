import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class WebsiteMessageOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  id: string;

  @Attribute(AttributeType.String)
  websiteId: string;

  @Attribute(AttributeType.String)
  role: string;

  @Attribute(AttributeType.String)
  content: string;

  @Attribute(AttributeType.String)
  status: string;

  @Attribute(AttributeType.String)
  parentMessageId?: string;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  constructor(props?: OptionalProps<WebsiteMessageOutput>) {
    super(props);
  }
}
