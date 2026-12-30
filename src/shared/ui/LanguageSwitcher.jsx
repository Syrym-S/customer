import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import {
  Button,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
// MUI: Button, List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip —
//    готовые элементы вёрстки
import CheckRounded from "@mui/icons-material/CheckRounded";
// Иконка CheckRounded из набора MUI
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";
// Иконка ExpandMoreRounded из набора MUI

import { DEFAULT_LANGUAGE } from "../i18n/language";
// DEFAULT_LANGUAGE — из language
import { useLanguagesStore } from "../model/languages.store";
// useLanguagesStore — глобальное состояние

/**
 * Компонент языка.
 *
 * @param {object} props
 * @param {'compact'|'list'} [props.variant="compact"]
 * @param {Function} [props.onSelected]
 * @param {object} [props.sx]
 * @returns {JSX.Element}
 */
export function LanguageSwitcher({ variant = "compact", onSelected, sx }) {
  const { t, i18n } = useTranslation();
  const [anchorEl, setAnchorEl] = useState(null);
  const availableLanguages = useLanguagesStore((state) => state.availableLanguages);

  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || DEFAULT_LANGUAGE;

  function handleOpen(event) {
    const anchorElement = event.currentTarget;

    anchorElement.blur();
    setAnchorEl(anchorElement);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  async function handleSelect(language) {
    handleClose();

    if (language === currentLanguage) {
      onSelected?.(language, false);
      return;
    }

    await i18n.changeLanguage(language);

    onSelected?.(language, true);
  }

  if (variant === "list") {
    return (
      <List disablePadding sx={sx}>
        {availableLanguages.map((language) => (
          <ListItemButton
            key={language}
            selected={language === currentLanguage}
            onClick={() => handleSelect(language)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemText
              primary={t(`settings.languages.${language}`)}
              slotProps={{
                primary: {
                  fontWeight: language === currentLanguage ? 600 : 400,
                },
              }}
            />

            {language === currentLanguage && (
              <ListItemIcon sx={{ minWidth: 0 }}>
                <CheckRounded color="primary" fontSize="small" />
              </ListItemIcon>
            )}
          </ListItemButton>
        ))}
      </List>
    );
  }

  return (
    <>
      <Tooltip title={t("settings.language.switcherLabel")}>
        <Button
          variant="outlined"
          onClick={handleOpen}
          aria-label={t("settings.language.switcherLabel")}
          endIcon={
            <ExpandMoreRounded
              fontSize="small"
              sx={{
                transition: "transform 0.2s ease",
                transform: anchorEl ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          }
          sx={{
            minWidth: 0,
            px: 1.25,
            color: "text.primary",
            borderColor: "divider",
            textTransform: "uppercase",
            flexShrink: 0,
            ...sx,
          }}
        >
          {currentLanguage}
        </Button>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        // Opening the list leaves the page scroll untouched, so the scrollbar
        // is not swapped for padding and the header controls stay put. The
        // menu keeps hanging off its button because the header is sticky.
        disableScrollLock
      >
        {availableLanguages.map((language) => (
          <MenuItem
            key={language}
            selected={language === currentLanguage}
            onClick={() => handleSelect(language)}
          >
            <ListItemText>{t(`settings.languages.${language}`)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

LanguageSwitcher.propTypes = {
  variant: PropTypes.oneOf(["compact", "list"]),
  onSelected: PropTypes.func,
  sx: PropTypes.object,
};
