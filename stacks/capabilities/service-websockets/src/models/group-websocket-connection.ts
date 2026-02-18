import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("GroupWebSocketConnection")
@Index({
  PK: ["WEBSOCKET_CONNECTION", "connectionId"],
  SK: ["GROUP", "group"],
})
@GSI1({
  PK: ["GROUP", "group"],
  SK: ["WEBSOCKET_CONNECTION", "connectionId"],
})
export class GroupWebSocketConnection extends SingleTableItem {
  @Attribute(AttributeType.String)
  connectionId: string;

  @Attribute(AttributeType.String)
  userId: string;

  @Attribute(AttributeType.String)
  domainName: string;

  @Attribute(AttributeType.String)
  stage: string;

  @Attribute(AttributeType.String)
  group: string;

  @Attribute(AttributeType.Integer)
  ttl: number;

  constructor(props: OptionalProps<GroupWebSocketConnection>) {
    super(props);

    if (props?.ttl) {
      const nextTtl = new Date(this.createdAt);
      nextTtl.setHours(nextTtl.getHours() + 2);
      this.ttl = Math.floor(nextTtl.getTime() / 1000);
    }
  }
}
