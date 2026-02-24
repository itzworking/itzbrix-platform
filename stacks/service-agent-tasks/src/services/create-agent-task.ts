import { AgentTask } from "../models/agent-task";
import { AgentTaskRepository } from "../repositories/agent-task-repository";

import { Website } from "@/service-websites/models/website";

export const createAgentTask = async (input: {
  taskType: "GENERATE_WEBSITE" | "EDIT_WEBSITE" | "DEPLOY_WEBSITE";
  website: Website;
  userMessage: string;
  systemPrompt: string;
  files?: string[];
}) => {
  const agentTask = new AgentTask({
    taskType: input.taskType,
    status: "PENDING",
    websiteId: input.website.id,
    workspaceId: input.website.workspaceId,
    input: {
      userMessage: input.userMessage,
      systemPrompt: input.systemPrompt,
      files: input.files,
    },
  });

  return AgentTaskRepository.insert(agentTask);
};
