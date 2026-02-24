import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class WebsiteOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  id: string;

  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  blueprintId: string;

  @Attribute(AttributeType.String)
  name?: string;

  @Attribute(AttributeType.String)
  description?: string;

  @Attribute(AttributeType.String)
  generationStatus: string;

  @Attribute(AttributeType.Date)
  generatedAt?: Date;

  @Attribute(AttributeType.String)
  latestRevisionId?: string;

  @Attribute(AttributeType.String)
  publishedRevisionId?: string;

  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  locales?: string[];

  @Attribute(AttributeType.Object)
  data?: Record<string, unknown>;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  constructor(props?: OptionalProps<WebsiteOutput>) {
    super(props);
  }
}
