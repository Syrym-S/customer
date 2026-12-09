import { useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  Link as MuiLink,
  Typography,
} from "@mui/material";

import { useAuthTranslation } from "../i18n/useAuthTranslation";
import { AgreementDocumentDialog } from "./AgreementDocumentDialog";

export function AgreementConsentField({
  checked,
  onChange,
  error,
  disabled = false,
}) {
  const { t } = useAuthTranslation();

  const [isDocumentOpen, setIsDocumentOpen] = useState(false);

  function openDocument(event) {
    event.preventDefault();
    event.stopPropagation();
    setIsDocumentOpen(true);
  }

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
              onClick={openDocument}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  openDocument(event);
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

      <AgreementDocumentDialog
        open={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
        onAccept={
          checked
            ? undefined
            : () => {
                onChange(true);
                setIsDocumentOpen(false);
              }
        }
      />
    </Box>
  );
}

AgreementConsentField.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  disabled: PropTypes.bool,
};
