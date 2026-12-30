import { CircularProgress, MenuItem } from "@mui/material";
// MUI: CircularProgress, MenuItem — готовые элементы вёрстки
import { useContext, useEffect } from "react";
// React: useContext, useEffect — локальное состояние, эффекты и мемоизация компонента
import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана
import { AuthLanguagesContext } from "./auth-languages.context";
// AuthLanguagesContext — из auth-languages.context
import FormInput from "./FormInput";
// FormInput — дочерний компонент

/**
 * Выпадающий список языка.
 *
 * @param {object} props
 * @param {object} [props.value]
 * @param {object} [props.onChange]
 * @param {object} [props.name]
 * @param {object} props.props Остальные пропсы пробрасываются дальше.
 * @returns {JSX.Element}
 */
export default function LanguageSelect({ value, onChange, name, ...props }) {
  const { t, i18n } = useAuthTranslation();
  const { languages, loading, error } = useContext(AuthLanguagesContext);
  const currentLanguage = value ?? i18n.language;
  const selectedLanguage = languages.some(({ code }) => code === currentLanguage)
    ? currentLanguage
    : languages.find(({ code }) => code === i18n.language)?.code ||
      languages[0]?.code || "";
  const statusMessage = loading
    ? ""
    : error
      ? "Не удалось загрузить языки"
      : languages.length === 0
        ? "Нет доступных языков"
        : "";

  useEffect(() => {
    if (!selectedLanguage) return;

    if (value !== undefined && value !== selectedLanguage) {
      onChange?.({ target: { name, value: selectedLanguage } });
    }
    if (i18n.language !== selectedLanguage) {
      i18n.changeLanguage(selectedLanguage);
    }
  }, [selectedLanguage, value, onChange, name, i18n]);

  return (
    <FormInput
      {...props}
      name={name}
      value={selectedLanguage}
      disabled={props.disabled || loading || error || languages.length === 0}
      error={props.error || error}
      helperText={loading ? undefined : props.helperText || (statusMessage && t(statusMessage))}
      onChange={(event) => {
        onChange?.(event);
        i18n.changeLanguage(event.target.value);
      }}
      select
      fullWidth={false}
      margin="none"
      size="small"
      sx={{
        width: 72,
        maxWidth: "100%",
        display: "flex",
        ml: "auto",
        "& .MuiOutlinedInput-root": { borderRadius: 3, height: 40 },
        "& .MuiSelect-select.MuiInputBase-input": {
          minWidth: 0,
          pl: 1,
          pr: loading ? 1 : 3,
        },
        "& .MuiSelect-icon": { right: 2, visibility: loading ? "hidden" : "visible" },
      }}
      slotProps={{
        select: {
          displayEmpty: true,
          inputProps: { "aria-label": t("Язык"), "aria-busy": loading },
          renderValue: (language) => loading ? (
            <CircularProgress
              size={16}
              aria-label={t("Загрузка языков...")}
              sx={{ display: "block", mx: "auto" }}
            />
          ) : language.toUpperCase(),
          MenuProps: {
            slotProps: {
              paper: { sx: { borderRadius: 2 } },
              list: {
                sx: {
                  "& .MuiMenuItem-root": {
                    borderRadius: 1.5,
                    mx: 0.5,
                    my: 0.25,
                  },
                },
              },
            },
          },
        },
      }}
    >
      {languages.map(({ id, code, name }) => (
        <MenuItem key={id ?? code} value={code}>{name}</MenuItem>
      ))}
    </FormInput>
  );
}
