import { OptionalProps } from "@itzworking/decorated-class";

import { DomainCertificateOutput } from "./domain-certificate-output";

export class DomainCertificateAdminOutput extends DomainCertificateOutput {
  constructor(props?: OptionalProps<DomainCertificateAdminOutput>) {
    super(props);
  }
}
