import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Link as MuiLink,
  Typography,
} from "@mui/material";

import { useUserAgreementStore } from "../model/user-agreement.store";
import { USER_AGREEMENT_RENDER_MODE_FRAME } from "../config/user-agreement.config";
import { UserAgreementDocument } from "./UserAgreementDocument";
import { logoutApi } from "../api/auth.api";
import { isNative } from "../config/platform";
import { isStaging } from "../api/api-client";

export function UserAgreementGateModal() {
  const { t, i18n } = useTranslation();

  const isGateEnabled = useUserAgreementStore((state) => state.isGateEnabled);
  const isActual = useUserAgreementStore((state) => state.isActual);
  const activeVersion = useUserAgreementStore((state) => state.activeVersion);
  const renderMode = useUserAgreementStore((state) => state.renderMode);
  const toggleRenderMode = useUserAgreementStore(
    (state) => state.toggleRenderMode,
  );
  const isAccepting = useUserAgreementStore((state) => state.isAccepting);
  const acceptActiveVersion = useUserAgreementStore(
    (state) => state.acceptActiveVersion,
  );
  const checkUserAgreement = useUserAgreementStore(
    (state) => state.checkUserAgreement,
  );

  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [acceptError, setAcceptError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isBlocked = isGateEnabled && isActual === false;

  async function handleAccept() {
    setAcceptError("");

    try {
      await acceptActiveVersion();
    } catch (error) {
      if (error.response?.status === 409) {
        setAcceptError(t("userAgreement.versionChanged"));
        setIsConsentGiven(false);
        checkUserAgreement().catch(() => {});
        return;
      }

      setAcceptError(
        error.response?.data?.message ||
          error.message ||
          t("userAgreement.acceptFailed"),
      );
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logoutApi();

      if (isNative) {
        window.location.hash = "#/auth/login";
        return;
      }

      window.location.replace(isStaging ? "/staging/auth/login" : "/auth/login");
    } catch {
      setIsLoggingOut(false);
    }
  }

  return (
    <Dialog
      open={isBlocked}
      disableEscapeKeyDown
      fullWidth
      maxWidth="md"
      onClose={() => {}}
    >
      <DialogTitle sx={{ pb: 1 }}>{t("userAgreement.gateTitle")}</DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t("userAgreement.gateDescription")}
        </Typography>

        {activeVersion?.publicVersionName && (
          <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
            {t("userAgreement.version", {
              version: activeVersion.publicVersionName,
            })}
          </Typography>
        )}

        <UserAgreementDocument
          language={i18n.resolvedLanguage || i18n.language}
          mode={renderMode}
          height="55vh"
        />

        <Box sx={{ mt: 1 }}>
          <MuiLink component="button" type="button" onClick={toggleRenderMode}>
            {renderMode === USER_AGREEMENT_RENDER_MODE_FRAME
              ? t("userAgreement.switchToHtml")
              : t("userAgreement.switchToFrame")}
          </MuiLink>
        </Box>

        <FormControlLabel
          sx={{ mt: 2 }}
          control={
            <Checkbox
              checked={isConsentGiven}
              onChange={(event) => setIsConsentGiven(event.target.checked)}
              disabled={isAccepting}
            />
          }
          label={t("userAgreement.consent")}
        />

        {acceptError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {acceptError}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, justifyContent: "space-between" }}>
        <Button
          variant="text"
          color="inherit"
          onClick={handleLogout}
          disabled={isAccepting || isLoggingOut}
        >
          {t("userAgreement.logout")}
        </Button>

        <Button
          variant="contained"
          onClick={handleAccept}
          disabled={!isConsentGiven || isAccepting || isLoggingOut}
          startIcon={isAccepting ? <CircularProgress size={16} /> : null}
        >
          {isAccepting ? t("userAgreement.accepting") : t("userAgreement.accept")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
