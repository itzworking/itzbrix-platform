import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { logger } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { createAgentTask } from "@/service-agent-tasks/services/create-agent-task";
import { DynamodbEventDetail } from "@/service-events-dispatcher/models/dynamodb-event-detail";
import { Blueprint } from "@/service-websites/models/blueprint";
import { Website } from "@/service-websites/models/website";
import { WebsiteMessage } from "@/service-websites/models/website-message";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { createSystemPrompt } from "@/service-websites/services/create-system-prompt";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<DynamodbEventDetail<WebsiteMessage>>
>;

export class HandleWebsiteMessageCreated extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const message = body.detail.data.newImage;

    logger.info("Website message created", {
      websiteId: message?.websiteId,
      messageId: message?.id,
    });

    if (!message) return;

    const website = await WebsiteRepository.get(
      new Website({ id: message.websiteId }),
    );

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: website.blueprintId }),
    );

    const systemPrompt = createSystemPrompt({ website, blueprint });

    // TODO: files will be URLs to download and store + maybe check if it is a real file

    await createAgentTask({
      taskType: "EDIT_WEBSITE",
      website,
      userMessage: message.content,
      systemPrompt,
      files: message.files,
    });
  }
}
