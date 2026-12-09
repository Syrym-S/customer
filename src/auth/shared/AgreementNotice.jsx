import { useState } from "react";
import { Box, Link as MuiLink, Typography } from "@mui/material";

import { useAuthTranslation } from "../i18n/useAuthTranslation";
import { AgreementDocumentDialog } from "./AgreementDocumentDialog";

export function AgreementNotice() {
  const { t } = useAuthTranslation();

  const [isDocumentOpen, setIsDocumentOpen] = useState(false);

  function openDocument(event) {
    event.preventDefault();
    setIsDocumentOpen(true);
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {t("Входя в систему, вы соглашаетесь с")}{" "}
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

      <AgreementDocumentDialog
        open={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
      />
    </Box>
  );
}
