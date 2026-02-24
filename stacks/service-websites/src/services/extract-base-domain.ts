export const extractBaseDomain = (domainName: string): string => {
  const name = domainName.startsWith("*.") ? domainName.slice(2) : domainName;

  const parts = name.split(".");

  if (parts.length <= 2) {
    return name;
  }

  return parts.slice(1).join(".");
};
