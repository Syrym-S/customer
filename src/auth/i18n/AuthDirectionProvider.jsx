import { useLayoutEffect } from "react";
// React: useLayoutEffect — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { CacheProvider } from "@emotion/react";
// Emotion: CacheProvider — настройка генерации стилей
import createCache from "@emotion/cache";
// Emotion: кэш стилей (нужен для RTL)
import { createTheme, ThemeProvider } from "@mui/material/styles";
// MUI: createTheme, ThemeProvider — доступ к теме оформления
import rtlPlugin from "@mui/stylis-plugin-rtl";
// @mui/stylis-plugin-rtl: rtlPlugin
import { prefixer } from "stylis";
// stylis: prefixer — препроцессор CSS для Emotion
import i18n from "./index";
// i18n — из index
import { SlideUpTransition } from "../../shared/ui/SlideUpTransition";
// SlideUpTransition — дочерний компонент
import { MODAL_TRANSITION_DURATION } from "../../shared/config/transitions";
// MODAL_TRANSITION_DURATION — из transitions

const caches = {
  ltr: createCache({ key: "auth-ltr" }),
  rtl: createCache({ key: "auth-rtl", stylisPlugins: [prefixer, rtlPlugin] }),
};

const components = {
  MuiInputBase: {
    styleOverrides: {
      input: { fontSize: 16 },
    },
  },
  MuiDialog: {
    defaultProps: {
      slots: {
        transition: SlideUpTransition,
      },
      transitionDuration: MODAL_TRANSITION_DURATION,
    },
  },
};

const themes = {
  ltr: createTheme({ direction: "ltr", components }),
  rtl: createTheme({ direction: "rtl", components }),
};

/**
 * Провайдер контекста авторизации.
 *
 * @param {object} props
 * @param {object} [props.children]
 * @returns {JSX.Element}
 */
export default function AuthDirectionProvider({ children }) {
  useTranslation("translation", { i18n });
  const language = i18n.resolvedLanguage || i18n.language;
  const direction = i18n.dir(language);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousDir = root.getAttribute("dir");
    const previousLang = root.getAttribute("lang");

    // Set direction on HTML so portaled menus and dialogs inherit it too.
    root.setAttribute("dir", direction);
    root.setAttribute("lang", language);

    return () => {
      if (previousDir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", previousDir);
      if (previousLang === null) root.removeAttribute("lang");
      else root.setAttribute("lang", previousLang);
    };
  }, [direction, language]);

  return (
    <CacheProvider value={caches[direction]}>
      <ThemeProvider theme={themes[direction]}>{children}</ThemeProvider>
    </CacheProvider>
  );
}
