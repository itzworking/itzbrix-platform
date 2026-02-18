import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("UserWebSocketConnection")
@Index({
  PK: ["WEBSOCKET_CONNECTION", "connectionId"],
  SK: ["WEBSOCKET_CONNECTION", "connectionId"],
})
@GSI1({
  PK: ["USER", "userId"],
  SK: ["WEBSOCKET_CONNECTION", "connectionId"],
})
export class UserWebSocketConnection extends SingleTableItem {
  @Attribute(AttributeType.String)
  connectionId: string;

  @Attribute(AttributeType.String)
  userId: string;

  @Attribute(AttributeType.String)
  domainName: string;

  @Attribute(AttributeType.String)
  stage: string;

  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  groups: string[];

  @Attribute(AttributeType.Integer)
  ttl: number;

  constructor(props: OptionalProps<UserWebSocketConnection>) {
    super(props);

    if (props?.ttl) {
      const nextTtl = new Date(this.createdAt);
      nextTtl.setHours(nextTtl.getHours() + 2);
      this.ttl = Math.floor(nextTtl.getTime() / 1000);
    }
  }
}
