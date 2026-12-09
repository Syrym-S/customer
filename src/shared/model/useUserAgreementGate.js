import { useEffect } from "react";

import { useUserAgreementStore } from "./user-agreement.store";

const USER_AGREEMENT_POLL_INTERVAL_MS = 15 * 60 * 1000;

export function useUserAgreementGate({ enabled = true } = {}) {
  const isActual = useUserAgreementStore((state) => state.isActual);
  const checkUserAgreement = useUserAgreementStore(
    (state) => state.checkUserAgreement,
  );
  const refreshGateFlag = useUserAgreementStore(
    (state) => state.refreshGateFlag,
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    function pollUserAgreementState() {
      checkUserAgreement().catch(() => {});
      refreshGateFlag().catch(() => {});
    }

    pollUserAgreementState();

    const intervalId = setInterval(
      pollUserAgreementState,
      USER_AGREEMENT_POLL_INTERVAL_MS,
    );

    return () => clearInterval(intervalId);
  }, [enabled, checkUserAgreement, refreshGateFlag]);

  return isActual;
}
