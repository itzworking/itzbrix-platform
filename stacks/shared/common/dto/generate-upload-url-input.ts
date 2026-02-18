import {
  Attribute,
  AttributeType,
  DecoratedClass,
  Min,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class GenerateUploadUrlInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  fileName: string;

  @NotNull
  @Min(1)
  @Attribute(AttributeType.Integer)
  fileSize: number;

  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  contentType: string;

  constructor(props?: OptionalProps<GenerateUploadUrlInput>) {
    super(props);
  }
}
