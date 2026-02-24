import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { DomainCertificateAdminOutput } from "./domain-certificate-admin-output";

export class ListDomainCertificatesAdminOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: DomainCertificateAdminOutput })
  items: DomainCertificateAdminOutput[];

  constructor(props?: OptionalProps<ListDomainCertificatesAdminOutput>) {
    super(props);
  }
}
