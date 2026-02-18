import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class GenerateUploadUrlOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  uploadUrl: string;

  @Attribute(AttributeType.String)
  fileId: string;

  @Attribute(AttributeType.Date)
  expiresAt: Date;

  constructor(props?: OptionalProps<GenerateUploadUrlOutput>) {
    super(props);
  }
}
