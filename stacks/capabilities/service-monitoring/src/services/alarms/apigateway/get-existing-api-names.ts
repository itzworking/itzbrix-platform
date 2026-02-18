import { getRestApis } from "../../clients/apigateway/get-rest-apis";

export const getExistingApiNames = async () => {
  const apis = await getRestApis();
  return (
    (apis.items
      ?.filter((api) => api.name)
      .map((api) => api.name) as string[]) || []
  );
};
