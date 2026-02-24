import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateWebsiteDomainInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  domainName: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  domainType: string;

  @Attribute(AttributeType.Boolean)
  isPrimary?: boolean;

  constructor(props?: OptionalProps<CreateWebsiteDomainInput>) {
    super(props);
  }
}
