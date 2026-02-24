import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import {
  Entity,
  GSI1,
  GSI2,
  Index,
  SingleTableItem,
} from "@itzworking/single-table";

@Entity("AgentTask")
@Index({
  PK: ["AGENT_TASK", "id"],
  SK: ["AGENT_TASK", "id"],
})
@GSI1({
  PK: ["AGENT_TASK"],
  SK: ["", "createdAt"],
})
@GSI2({
  PK: ["AGENT_TASK", "status"],
  SK: ["", "createdAt"],
})
export class AgentTask extends SingleTableItem {
  @Attribute(AttributeType.String)
  taskType: "GENERATE_WEBSITE" | "EDIT_WEBSITE" | "DEPLOY_WEBSITE";

  @Attribute(AttributeType.String)
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";

  @Attribute(AttributeType.String)
  websiteId: string;

  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.Object)
  input?: {
    userMessage: string;
    systemPrompt: string;
    files?: string[];
  };

  @Attribute(AttributeType.String)
  result?: string;

  @Attribute(AttributeType.Date)
  claimedAt?: Date;

  @Attribute(AttributeType.Date)
  claimExpiresAt?: Date;

  @Attribute(AttributeType.Date)
  completedAt?: Date;

  constructor(props?: OptionalProps<AgentTask>) {
    super(props);
  }
}
