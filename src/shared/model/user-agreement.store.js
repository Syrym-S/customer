import { create } from "zustand";

import { fetchFeatureFlags } from "../api/contract.api";
import {
  acceptUserAgreement,
  fetchActiveUserAgreement,
  fetchUserAgreementState,
} from "../api/user-agreement.api";
import {
  USER_AGREEMENT_RENDER_MODE,
  USER_AGREEMENT_RENDER_MODE_FRAME,
  USER_AGREEMENT_RENDER_MODE_HTML,
} from "../config/user-agreement.config";

const DEFAULT_IS_GATE_ENABLED = true;

function resolveIsActual(activeVersion, state) {
  if (!activeVersion) {
    return true;
  }

  if (!state) {
    return true;
  }

  if (state.isActual !== null) {
    return state.isActual;
  }

  if (state.versionId === null) {
    return false;
  }

  return String(state.versionId) === String(activeVersion.id);
}

export const useUserAgreementStore = create((set, get) => ({
  isGateEnabled:
    window?.APP_DATA?.features?.user_agreement ?? DEFAULT_IS_GATE_ENABLED,

  renderMode: USER_AGREEMENT_RENDER_MODE,

  isActual: null,
  activeVersion: null,
  acceptedVersionId: null,
  acceptedVersionName: "",
  acceptedAt: null,
  isAccepting: false,

  setRenderMode(mode) {
    set({
      renderMode:
        mode === USER_AGREEMENT_RENDER_MODE_HTML
          ? USER_AGREEMENT_RENDER_MODE_HTML
          : USER_AGREEMENT_RENDER_MODE_FRAME,
    });
  },

  toggleRenderMode() {
    get().setRenderMode(
      get().renderMode === USER_AGREEMENT_RENDER_MODE_FRAME
        ? USER_AGREEMENT_RENDER_MODE_HTML
        : USER_AGREEMENT_RENDER_MODE_FRAME,
    );
  },

  async refreshGateFlag() {
    const features = await fetchFeatureFlags();

    set({
      isGateEnabled: features?.user_agreement ?? DEFAULT_IS_GATE_ENABLED,
    });
  },

  async checkUserAgreement() {
    const [activeVersion, state] = await Promise.all([
      fetchActiveUserAgreement().catch(() => null),
      fetchUserAgreementState().catch(() => null),
    ]);

    set({
      activeVersion,
      isActual: resolveIsActual(activeVersion, state),
      acceptedVersionId: state?.versionId ?? null,
      acceptedVersionName: state?.publicVersionName ?? "",
      acceptedAt: state?.acceptedAt ?? null,
    });
  },

  async acceptActiveVersion() {
    const { activeVersion, isAccepting } = get();

    if (isAccepting) {
      return;
    }

    set({ isAccepting: true });

    try {
      const result = await acceptUserAgreement(activeVersion?.id ?? null);

      set({
        isActual: true,
        acceptedVersionId: result.versionId ?? activeVersion?.id ?? null,
        acceptedVersionName: activeVersion?.publicVersionName ?? "",
        acceptedAt: result.acceptedAt ?? new Date().toISOString(),
      });

      await get().checkUserAgreement().catch(() => {});
    } finally {
      set({ isAccepting: false });
    }
  },
}));

export function getUserAgreementGateState() {
  const { isGateEnabled, isActual } = useUserAgreementStore.getState();

  return { isGateEnabled, isActual };
}
