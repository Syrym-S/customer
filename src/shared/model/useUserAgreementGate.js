import { useEffect } from "react";

import { useUserAgreementStore } from "./user-agreement.store";

const USER_AGREEMENT_POLL_INTERVAL_MS = 15 * 60 * 1000;

export function useUserAgreementGate() {
  const isActual = useUserAgreementStore((state) => state.isActual);
  const checkUserAgreement = useUserAgreementStore(
    (state) => state.checkUserAgreement,
  );
  const refreshGateFlag = useUserAgreementStore(
    (state) => state.refreshGateFlag,
  );

  useEffect(() => {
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
  }, [checkUserAgreement, refreshGateFlag]);

  return isActual;
}
