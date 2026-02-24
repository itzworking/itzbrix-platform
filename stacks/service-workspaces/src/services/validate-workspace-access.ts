import { getContext, NotFoundError } from "@itzworking/powertools";

import { Workspace } from "../models/workspace";
import { WorkspaceMember } from "../models/workspace-member";
import { WorkspaceMemberRepository } from "../repositories/workspace-member-repository";
import { WorkspaceRepository } from "../repositories/workspace-repository";

import { CognitoGroup } from "@/shared/common/dto/cognito-group";
import { getContextUserId } from "@/shared/utils/get-context-user-id";

export const validateWorkspaceAccess = async (
  workspaceId: string,
): Promise<{ workspace: Workspace; membership?: WorkspaceMember }> => {
  const workspace = await WorkspaceRepository.get(
    new Workspace({ id: workspaceId }),
  );

  const userId = getContextUserId();

  try {
    const membership = await WorkspaceMemberRepository.getMembership(
      workspaceId,
      userId,
    );
    return { workspace, membership };
  } catch {
    // Not a member — check if user has Master group
  }

  const groups = getContext()?.user?.groups || [];
  if (groups.includes(CognitoGroup.MASTER)) {
    return { workspace };
  }

  throw new NotFoundError("Workspace not found");
};
