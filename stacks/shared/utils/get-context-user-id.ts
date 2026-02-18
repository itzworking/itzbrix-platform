import { getContext, UnauthorizedError } from "@itzworking/powertools";

export const getContextUserId = () => {
  const userId = getContext()?.user?.id;
  if (!userId) {
    throw new UnauthorizedError("User not found in context");
  }
  return userId;
};
