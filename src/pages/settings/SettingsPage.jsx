import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Checkbox,
  Collapse,
  Divider,
  FormControlLabel,
  FormGroup,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
// MUI: Accordion, AccordionDetails, AccordionSummary, Alert, Checkbox, Collapse, Divider,
//    FormControlLabel, FormGroup, Paper, Stack, Switch, Typography — готовые элементы
//    вёрстки
import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";
// Иконка ExpandMoreOutlined из набора MUI

import { PageContainer } from "../../shared/ui/PageContainer";
// PageContainer — дочерний компонент
import {
  notifyError,
  notifySuccess,
} from "../../shared/model/notifications.store";
// notifyError, notifySuccess — глобальное состояние
import { DEFAULT_LANGUAGE } from "../../shared/i18n/language";
// DEFAULT_LANGUAGE — из language
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
// LanguageSwitcher — дочерний компонент
import { usePushNotificationsStore } from "../../widgets/customer-notifications/model/push-notifications.store";
// usePushNotificationsStore — глобальное состояние
import {
  MAIL_NOTIFICATION_CATEGORIES,
  useMailNotificationsStore,
} from "../../widgets/customer-notifications/model/mail-notifications.store";
// MAIL_NOTIFICATION_CATEGORIES, useMailNotificationsStore — глобальное состояние

/**
 * Страница настроек.
 * @returns {JSX.Element}
 */
export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const [isLanguageExpanded, setIsLanguageExpanded] = useState(false);

  const {
    isLoaded: isMailLoaded,
    isLoading: isMailLoading,
    isSaving: isMailSaving,
    isEnabled: isMailEnabled,
    categories: mailCategories,
    load: loadMailSettings,
    setEnabled: setMailEnabled,
    setCategory: setMailCategory,
  } = useMailNotificationsStore();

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

  const isMailBusy = isMailLoading || isMailSaving;

  useEffect(() => {
    loadMailSettings().catch(() => {
      notifyError(i18n.t("settings.mail.loadFailed"));
    });
  }, [loadMailSettings, i18n]);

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

  function notifyMailFailure(error) {
    notifyError(
      error.response?.data?.message ||
        error.message ||
        t("settings.mail.saveFailed"),
    );
  }

  async function handleToggleMail(shouldEnable) {
    try {
      await setMailEnabled(shouldEnable);

      notifySuccess(
        shouldEnable ? t("settings.mail.enabled") : t("settings.mail.disabled"),
      );
    } catch (error) {
      notifyMailFailure(error);
    }
  }

  async function handleToggleMailCategory(category, isSelected) {
    try {
      await setMailCategory(category, isSelected);
    } catch (error) {
      notifyMailFailure(error);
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

        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Stack spacing={1}>
              <Typography variant="subtitle1" fontWeight={600}>
                {t("settings.mail.title")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("settings.mail.description")}
              </Typography>
            </Stack>

            <Switch
              checked={isMailEnabled}
              disabled={isMailBusy || !isMailLoaded}
              onChange={(event) => handleToggleMail(event.target.checked)}
              inputProps={{ "aria-label": t("settings.mail.title") }}
            />
          </Stack>

          <Collapse in={isMailEnabled} unmountOnExit>
            <Stack spacing={1.5} sx={{ pt: 2 }}>
              <Divider />

              <Stack spacing={0.5}>
                <Typography variant="subtitle2" fontWeight={600}>
                  {t("settings.mail.categoriesTitle")}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {t("settings.mail.categoriesHint")}
                </Typography>
              </Stack>

              <FormGroup>
                {MAIL_NOTIFICATION_CATEGORIES.map((category) => (
                  <FormControlLabel
                    key={category}
                    label={t(`settings.mail.categories.${category}`)}
                    control={
                      <Checkbox
                        checked={mailCategories.includes(category)}
                        disabled={isMailBusy}
                        onChange={(event) =>
                          handleToggleMailCategory(
                            category,
                            event.target.checked,
                          )
                        }
                      />
                    }
                  />
                ))}
              </FormGroup>

              {mailCategories.length === 0 && (
                <Alert severity="info">
                  {t("settings.mail.categoriesRequired")}
                </Alert>
              )}
            </Stack>
          </Collapse>
        </Paper>
      </Stack>
    </PageContainer>
  );
}
