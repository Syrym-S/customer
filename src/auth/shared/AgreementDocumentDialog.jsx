import { useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link as MuiLink,
} from "@mui/material";

import { useAuthTranslation } from "../i18n/useAuthTranslation";
import FormButton from "./FormButton";
import { UserAgreementDocument } from "../../shared/ui/UserAgreementDocument";
import {
  USER_AGREEMENT_RENDER_MODE,
  USER_AGREEMENT_RENDER_MODE_FRAME,
  USER_AGREEMENT_RENDER_MODE_HTML,
} from "../../shared/config/user-agreement.config";

export function AgreementDocumentDialog({ open, onClose, onAccept }) {
  const { t, i18n } = useAuthTranslation();

  const [renderMode, setRenderMode] = useState(USER_AGREEMENT_RENDER_MODE);

  const documentLabels = {
    title: t("Пользовательское соглашение"),
    loadFailed: t("Не удалось загрузить документ"),
    openInBrowser: t("Открыть документ в браузере"),
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{t("Пользовательское соглашение")}</DialogTitle>

      <DialogContent>
        <UserAgreementDocument
          language={i18n.resolvedLanguage || i18n.language}
          mode={renderMode}
          height="60vh"
          labels={documentLabels}
        />

        <Box sx={{ mt: 1 }}>
          <MuiLink
            component="button"
            type="button"
            onClick={() =>
              setRenderMode(
                renderMode === USER_AGREEMENT_RENDER_MODE_FRAME
                  ? USER_AGREEMENT_RENDER_MODE_HTML
                  : USER_AGREEMENT_RENDER_MODE_FRAME,
              )
            }
          >
            {renderMode === USER_AGREEMENT_RENDER_MODE_FRAME
              ? t("Показать обычным документом")
              : t("Показать во фрейме")}
          </MuiLink>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <FormButton variant="outlined" onClick={onClose}>
          {t("Закрыть")}
        </FormButton>

        {onAccept && (
          <FormButton variant="contained" onClick={onAccept}>
            {t("Принимаю")}
          </FormButton>
        )}
      </DialogActions>
    </Dialog>
  );
}

AgreementDocumentDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAccept: PropTypes.func,
};
