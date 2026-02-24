import { SingleTableRepository } from "@itzworking/single-table";

import { AgentTask } from "../models/agent-task";

class AgentTaskRepositoryClass extends SingleTableRepository<AgentTask> {
  override readonly tableName = process.env.AGENT_TASKS_TABLE_NAME || "";

  async listAll() {
    const item = new AgentTask({});
    const { items } = await this.query(item, { index: "GSI1", queryAll: true });
    return items;
  }

  async listByStatus(
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED",
  ) {
    const item = new AgentTask({ status });
    const { items } = await this.query(item, { index: "GSI2", queryAll: true });
    return items;
  }
}

export const AgentTaskRepository = new AgentTaskRepositoryClass();
