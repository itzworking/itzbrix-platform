import { SingleTableRepository } from "@itzworking/single-table";

import { ContactRequest } from "../models/contact-request";

class ContactRequestRepositoryClass extends SingleTableRepository<ContactRequest> {
  override readonly tableName = process.env.MAIN_TABLE_NAME || "";
}

export const ContactRequestRepository = new ContactRequestRepositoryClass();
