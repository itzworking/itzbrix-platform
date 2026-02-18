/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export type ChangePath = {
  path: string;
  oldValue: any;
  newValue: any;
  changeType: "added" | "removed" | "modified";
};

export class DynamodbEventDetail<T = any> extends DecoratedClass {
  @Attribute(AttributeType.String)
  dynamodbEventName: "INSERT" | "MODIFY" | "REMOVE";

  @Attribute(AttributeType.String)
  dynamodbEventSourceARN?: string;

  @Attribute(AttributeType.String)
  dynamodbTableName?: string;

  @Attribute(AttributeType.Object)
  newImage?: T;

  @Attribute(AttributeType.Object)
  oldImage?: T;

  @Attribute(AttributeType.List)
  changes?: ChangePath[];

  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  updatedPaths?: string[];

  constructor(props?: OptionalProps<DynamodbEventDetail<T>>) {
    super(props);
  }
}
