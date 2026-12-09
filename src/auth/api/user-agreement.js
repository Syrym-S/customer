import { api } from "./client";
import { normalizeUserAgreementVersion } from "../../shared/api/user-agreement.api";
import { USER_AGREEMENT_API_PATH } from "../../shared/config/user-agreement.config";

export async function getActiveUserAgreementRequest() {
  const response = await api.get(USER_AGREEMENT_API_PATH);

  return normalizeUserAgreementVersion(response.data);
}
