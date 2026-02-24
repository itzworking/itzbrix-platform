import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { logger } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { createAgentTask } from "@/service-agent-tasks/services/create-agent-task";
import { DynamodbEventDetail } from "@/service-events-dispatcher/models/dynamodb-event-detail";
import { Blueprint } from "@/service-websites/models/blueprint";
import { Website } from "@/service-websites/models/website";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { createSystemPrompt } from "@/service-websites/services/create-system-prompt";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<DynamodbEventDetail<Website>>
>;

export class HandleWebsiteCreated extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const website = body.detail.data.newImage;

    logger.info("Website created", { websiteId: website?.id });

    if (!website) return;

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: website.blueprintId }),
    );

    const systemPrompt = createSystemPrompt({ website, blueprint });

    await createAgentTask({
      taskType: "GENERATE_WEBSITE",
      website,
      userMessage: website.generationMessage || "",
      systemPrompt,
    });
  }
}
