import { useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormHelperText,
  Link as MuiLink,
  Typography,
} from "@mui/material";

import { useAuthTranslation } from "../i18n/useAuthTranslation";
import { UserAgreementDocument } from "../../shared/ui/UserAgreementDocument";
import {
  USER_AGREEMENT_RENDER_MODE_FRAME,
  USER_AGREEMENT_RENDER_MODE_HTML,
  USER_AGREEMENT_RENDER_MODE,
} from "../../shared/config/user-agreement.config";

export function AgreementConsentField({
  checked,
  onChange,
  error,
  disabled = false,
}) {
  const { t, i18n } = useAuthTranslation();

  const [isDocumentOpen, setIsDocumentOpen] = useState(false);
  const [renderMode, setRenderMode] = useState(USER_AGREEMENT_RENDER_MODE);

  const documentLabels = {
    title: t("Пользовательское соглашение"),
    loadFailed: t("Не удалось загрузить документ"),
    openInBrowser: t("Открыть документ в браузере"),
  };

  return (
    <Box sx={{ mt: 2 }}>
      <FormControlLabel
        sx={{ alignItems: "flex-start", mr: 0 }}
        control={
          <Checkbox
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            disabled={disabled}
            sx={{ py: 0, mt: "-2px" }}
          />
        }
        label={
          <Typography variant="body2">
            {t("Ознакомлен с")}{" "}
            <MuiLink
              component="span"
              role="button"
              tabIndex={0}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsDocumentOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  setIsDocumentOpen(true);
                }
              }}
              sx={{ cursor: "pointer" }}
            >
              {t("Пользовательским соглашением")}
            </MuiLink>
          </Typography>
        }
      />

      {error && <FormHelperText error>{t(error)}</FormHelperText>}

      <Dialog
        open={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
        fullWidth
        maxWidth="md"
      >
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

        <DialogActions>
          <Button onClick={() => setIsDocumentOpen(false)}>
            {t("Закрыть")}
          </Button>

          {!checked && (
            <Button
              variant="contained"
              onClick={() => {
                onChange(true);
                setIsDocumentOpen(false);
              }}
            >
              {t("Принимаю")}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}

AgreementConsentField.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  disabled: PropTypes.bool,
};
