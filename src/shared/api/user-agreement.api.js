import { apiClient } from "./api-client";
import {
  USER_AGREEMENT_ACCEPT_PATH,
  USER_AGREEMENT_API_PATH,
} from "../config/user-agreement.config";

const GATE_EXEMPT_CONFIG = {
  skipContractGate: true,
  skipUserAgreementGate: true,
};

function pickFirst(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return null;
}

function normalizeBoolean(value) {
  if (value === true || value === false) {
    return value;
  }

  if (value === 1 || value === "1" || value === "true") {
    return true;
  }

  if (value === 0 || value === "0" || value === "false") {
    return false;
  }

  return null;
}

export function normalizeUserAgreementVersion(payload) {
  const source = payload?.data ?? payload;
  const version = Array.isArray(source) ? source[0] : source;

  if (!version || typeof version !== "object") {
    return null;
  }

  const id = pickFirst(version.id, version.version_id, version.versionId);

  if (id === null) {
    return null;
  }

  return {
    id,
    publicVersionName: String(
      pickFirst(version.public_version_name, version.publicVersionName) ?? "",
    ),
    internalVersionName: String(
      pickFirst(version.internal_version_name, version.internalVersionName) ??
        "",
    ),
    role: String(pickFirst(version.role) ?? ""),
    startedAt: pickFirst(version.started_at, version.startedAt),
    expiredAt: pickFirst(version.expired_at, version.expiredAt),
  };
}

export function extractProfileUserAgreement(payload) {
  const profile = payload?.data ?? payload;

  if (!profile || typeof profile !== "object") {
    return null;
  }

  const nested =
    profile.user_agreement ?? profile.userAgreement ?? profile.agreement ?? null;

  const source = nested && typeof nested === "object" ? nested : profile;

  return {
    versionId: pickFirst(
      source.user_agreement_version_id,
      source.userAgreementVersionId,
      source.agreement_version_id,
      source.agreementVersionId,
      nested ? source.id : null,
      nested ? source.version_id : null,
    ),
    publicVersionName: String(
      pickFirst(
        source.user_agreement_version_name,
        source.public_version_name,
        source.publicVersionName,
      ) ?? "",
    ),
    acceptedAt: pickFirst(
      source.user_agreement_accepted_at,
      source.userAgreementAcceptedAt,
      source.agreement_accepted_at,
      source.agreementAcceptedAt,
      nested ? source.accepted_at : null,
    ),
    isActual: normalizeBoolean(
      pickFirst(
        source.user_agreement_is_actual,
        source.userAgreementIsActual,
        source.agreement_is_actual,
        source.agreementIsActual,
        nested ? source.is_actual : null,
      ),
    ),
  };
}

export async function fetchActiveUserAgreement() {
  const response = await apiClient.get(USER_AGREEMENT_API_PATH, GATE_EXEMPT_CONFIG);

  return normalizeUserAgreementVersion(response.data);
}

export async function fetchUserAgreementState() {
  const response = await apiClient.get(
    "/customer/profile/v1/get",
    GATE_EXEMPT_CONFIG,
  );

  return extractProfileUserAgreement(response.data);
}

export async function acceptUserAgreement(versionId) {
  const response = await apiClient.post(
    USER_AGREEMENT_ACCEPT_PATH,
    versionId === null || versionId === undefined
      ? {}
      : { agreement_version_id: versionId },
    GATE_EXEMPT_CONFIG,
  );

  const data = response.data?.data ?? response.data ?? {};

  return {
    versionId: pickFirst(data.agreement_version_id, data.version_id, versionId),
    acceptedAt: pickFirst(data.accepted_at, data.acceptedAt),
  };
}
