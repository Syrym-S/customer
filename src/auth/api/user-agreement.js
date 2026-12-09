import { api } from "./client";
import { normalizeUserAgreementVersion } from "../../shared/api/user-agreement.api";

export async function getActiveUserAgreementRequest() {
  const response = await api.get("/user-agreement/");

  return normalizeUserAgreementVersion(response.data);
}
