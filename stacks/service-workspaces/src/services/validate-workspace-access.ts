import { getContext, NotFoundError } from "@itzworking/powertools";

import { WorkspaceMemberRepository } from "../repositories/workspace-member-repository";

import { CognitoGroup } from "@/shared/common/dto/cognito-group";
import { getContextUserId } from "@/shared/utils/get-context-user-id";


export const validateWorkspaceAccess = async (workspaceId: string) => {
  const userId = getContextUserId();

  try {
    await WorkspaceMemberRepository.getMembership(workspaceId, userId);
    return;
  } catch {
    // Not a member — check if user has Master group
  }

  const groups = getContext()?.user?.groups || [];
  if (groups.includes(CognitoGroup.MASTER)) {
    return;
  }

  throw new NotFoundError("Workspace not found");
};
