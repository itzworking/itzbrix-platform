import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateDomainCertificateInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  workspaceId: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  domainName: string;

  constructor(props?: OptionalProps<CreateDomainCertificateInput>) {
    super(props);
  }
}
