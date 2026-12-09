import { useTranslation } from "react-i18next";
import { Box, Typography } from "@mui/material";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";

import { useUserAgreementStore } from "../../../shared/model/user-agreement.store";
import { buildUserAgreementPageUrl } from "../../../shared/config/user-agreement.config";
import { openExternalLink } from "../../../shared/lib/external-link";

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("ru-RU");
}

export function UserAgreementCard() {
  const { t, i18n } = useTranslation();

  const isActual = useUserAgreementStore((state) => state.isActual);
  const acceptedVersionName = useUserAgreementStore(
    (state) => state.acceptedVersionName,
  );
  const acceptedAt = useUserAgreementStore((state) => state.acceptedAt);
  const activeVersion = useUserAgreementStore((state) => state.activeVersion);

  const versionName = acceptedVersionName || activeVersion?.publicVersionName || "";
  const acceptedDate = formatDate(acceptedAt);
  const isOutdated = isActual === false;

  const url = buildUserAgreementPageUrl(i18n.resolvedLanguage || i18n.language);

  function handleOpen() {
    openExternalLink(url);
  }

  return (
    <Box
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          handleOpen();
        }
      }}
      sx={{
        p: 2,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        border: "1px solid",
        borderColor: isOutdated ? "warning.main" : "divider",
        borderRadius: 2,
        backgroundColor: isOutdated
          ? "rgba(237, 108, 2, 0.04)"
          : "background.paper",
        cursor: "pointer",
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isOutdated
            ? "rgba(237, 108, 2, 0.08)"
            : "rgba(24, 87, 196, 0.08)",
          flexShrink: 0,
        }}
      >
        <GavelOutlinedIcon
          color={isOutdated ? "warning" : "primary"}
          fontSize="medium"
        />
      </Box>

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {t("userAgreement.title")}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block" }}
        >
          {versionName
            ? t("userAgreement.version", { version: versionName })
            : t("userAgreement.notAccepted")}
        </Typography>

        {acceptedDate && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block" }}
          >
            {t("userAgreement.acceptedAt", { date: acceptedDate })}
          </Typography>
        )}
      </Box>

      <OpenInNewOutlinedIcon fontSize="small" color="action" />
    </Box>
  );
}
