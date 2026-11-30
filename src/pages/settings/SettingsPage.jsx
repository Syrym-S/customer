import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";

import { PageContainer } from "../../shared/ui/PageContainer";
import {
  notifyError,
  notifySuccess,
} from "../../shared/model/notifications.store";
import { DEFAULT_LANGUAGE } from "../../shared/i18n/language";
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
import { usePushNotificationsStore } from "../../widgets/customer-notifications/model/push-notifications.store";

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const [isLanguageExpanded, setIsLanguageExpanded] = useState(false);

  const {
    isSupported: isPushSupported,
    permission: pushPermission,
    isEnabled: isPushEnabled,
    isBusy: isPushBusy,
    enable: enablePush,
    disable: disablePush,
  } = usePushNotificationsStore();

  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || DEFAULT_LANGUAGE;

  const currentLanguageName = t(`settings.languages.${currentLanguage}`);

  const isPushBlocked = pushPermission === "denied";

  async function handleTogglePush(shouldEnable) {
    try {
      if (!shouldEnable) {
        await disablePush();
        notifySuccess(t("settings.push.disabled"));
        return;
      }

      const isGranted = await enablePush();

      if (isGranted) {
        notifySuccess(t("settings.push.enabled"));
        return;
      }

      notifyError(t("settings.push.blocked"));
    } catch (error) {
      notifyError(
        error.response?.data?.message ||
          error.message ||
          t("settings.push.failed"),
      );
    }
  }

  function handleLanguageSelected(language, hasChanged) {
    setIsLanguageExpanded(false);

    if (hasChanged) {
      notifySuccess(t("settings.language.saved"));
    }
  }

  return (
    <PageContainer>
      <Stack useFlexGap spacing={3} sx={{ overflowAnchor: "none" }}>
        <Typography variant="h5" fontWeight={600}>
          {t("settings.title")}
        </Typography>

        <Accordion
          expanded={isLanguageExpanded}
          onChange={(event, nextExpanded) =>
            setIsLanguageExpanded(nextExpanded)
          }
          disableGutters
          elevation={0}
          sx={{
            width: "100%",
            boxSizing: "border-box",
            borderRadius: 1.5,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            "&:first-of-type, &:last-of-type": {
              borderRadius: 1.5,
            },
            "&::before": {
              display: "none",
            },
            "& .MuiAccordion-heading": {
              display: "block",
            },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreOutlinedIcon />}
            aria-label={t("settings.language.switcherLabel")}
            sx={{
              px: { xs: 2, sm: 3 },
              py: 1,
              minHeight: 0,
              "&.Mui-expanded": {
                minHeight: 0,
              },
              "& .MuiAccordionSummary-content": {
                minWidth: 0,
                my: 1,
                "&.Mui-expanded": {
                  my: 1,
                },
              },
            }}
          >
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={600}>
                {t("settings.language.title")}
              </Typography>

              <Typography variant="body2" color="text.secondary" noWrap>
                {isLanguageExpanded
                  ? t("settings.language.description")
                  : currentLanguageName}
              </Typography>
            </Stack>
          </AccordionSummary>

          <AccordionDetails
            sx={{
              px: { xs: 1.5, sm: 2 },
              pt: 0,
              pb: 1.5,
            }}
          >
            <LanguageSwitcher
              variant="list"
              onSelected={handleLanguageSelected}
              sx={{
                maxHeight: { xs: "50vh", sm: 360 },
                overflowY: "auto",
                overscrollBehavior: "contain",
              }}
            />
          </AccordionDetails>
        </Accordion>

        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Stack spacing={1}>
              <Typography variant="subtitle1" fontWeight={600}>
                {t("settings.push.title")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {!isPushSupported
                  ? t("settings.push.unsupported")
                  : isPushBlocked
                    ? t("settings.push.blocked")
                    : t("settings.push.description")}
              </Typography>
            </Stack>

            <Switch
              checked={isPushEnabled}
              disabled={!isPushSupported || isPushBusy}
              onChange={(event) => handleTogglePush(event.target.checked)}
              inputProps={{ "aria-label": t("settings.push.title") }}
            />
          </Stack>
        </Paper>
      </Stack>
    </PageContainer>
  );
}
