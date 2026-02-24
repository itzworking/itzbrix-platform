import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateWebsiteMessageInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  content: string;

  @Attribute(AttributeType.String)
  parentMessageId?: string;

  constructor(props?: OptionalProps<CreateWebsiteMessageInput>) {
    super(props);
  }
}
