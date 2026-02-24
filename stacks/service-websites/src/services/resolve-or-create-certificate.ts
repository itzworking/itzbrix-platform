import { BadRequestError } from "@itzworking/powertools";

import { DomainCertificate } from "../models/domain-certificate";
import { DomainCertificateRepository } from "../repositories/domain-certificate-repository";

import { extractBaseDomain } from "./extract-base-domain";

export const resolveOrCreateCertificate = async (
  workspaceId: string,
  domainName: string,
): Promise<DomainCertificate> => {
  const baseDomain = extractBaseDomain(domainName);
  const isWildcard = domainName.startsWith("*.");

  const certificates =
    await DomainCertificateRepository.listByWorkspaceAndBaseDomain(
      workspaceId,
      baseDomain,
    );

  const wildcardCert = certificates.find((c) => c.isWildcard);
  if (wildcardCert) {
    return wildcardCert;
  }

  const exactMatch = certificates.find((c) => c.domainName === domainName);
  if (exactMatch) {
    return exactMatch;
  }

  const exactCertCount = certificates.filter((c) => !c.isWildcard).length;
  if (exactCertCount >= 2 && !isWildcard) {
    throw new BadRequestError(
      `Too many exact certificates for ${baseDomain}. Create a wildcard certificate (*.${baseDomain}) first.`,
    );
  }

  const certificate = new DomainCertificate({
    workspaceId,
    domainName,
    baseDomain,
    isWildcard,
    status: "PENDING_VALIDATION",
  });

  await DomainCertificateRepository.insert(certificate);

  return certificate;
};
