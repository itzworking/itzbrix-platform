import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { DomainCertificateOutput } from "./domain-certificate-output";

export class ListDomainCertificatesOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: DomainCertificateOutput })
  items: DomainCertificateOutput[];

  constructor(props?: OptionalProps<ListDomainCertificatesOutput>) {
    super(props);
  }
}
