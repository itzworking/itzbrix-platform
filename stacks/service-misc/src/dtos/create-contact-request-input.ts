import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateContactRequestInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  firstName: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  lastName: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  email: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  phone: string;

  @Attribute(AttributeType.String)
  companyName?: string;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  expectedVolume: string;

  @Attribute(AttributeType.String)
  useCase?: string;

  constructor(props?: OptionalProps<CreateContactRequestInput>) {
    super(props);
  }
}
