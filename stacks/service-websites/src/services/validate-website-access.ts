import { Website } from "../models/website";
import { WebsiteRepository } from "../repositories/website-repository";

import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

export const validateWebsiteAccess = async (websiteId: string) => {
  const website = await WebsiteRepository.get(new Website({ id: websiteId }));

  await validateWorkspaceAccess(website.workspaceId);

  return website;
};
