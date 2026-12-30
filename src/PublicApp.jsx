import { useMemo } from "react";
// React: useMemo — локальное состояние, эффекты и мемоизация компонента
import { CacheProvider } from "@emotion/react";
// Emotion: CacheProvider — настройка генерации стилей
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { CssBaseline, ThemeProvider } from "@mui/material";
// MUI: CssBaseline, ThemeProvider — готовые элементы вёрстки
import { BrowserRouter, Route, Routes } from "react-router-dom";
// react-router-dom: BrowserRouter, Route, Routes — навигация и параметры маршрута
import { createAppTheme } from "./theme/theme";
// createAppTheme — из theme
import { createEmotionCache } from "./theme/createEmotionCache";
// createEmotionCache — вспомогательная функция модуля
import { getLanguageDirection } from "./shared/i18n/language";
// getLanguageDirection — из language
import { appBasename } from "./shared/api/api-client";
// appBasename — из api-client
import { AppErrorBoundary } from "./shared/ui/AppErrorBoundary";
// AppErrorBoundary — дочерний компонент
import { SharedLeadLayout } from "./widgets/shared-lead/ui/SharedLeadLayout";
// SharedLeadLayout — дочерний компонент
import { SharedLeadPage } from "./pages/shared-lead/SharedLeadPage";
// SharedLeadPage — дочерний компонент
import { SharedLeadNotFound } from "./pages/shared-lead/SharedLeadNotFound";
// SharedLeadNotFound — дочерний компонент

/**
 * Компонент приложения.
 * @returns {JSX.Element}
 */
function PublicApp() {
  const { i18n } = useTranslation();
  const direction = getLanguageDirection(i18n.resolvedLanguage);

  const emotionCache = useMemo(
    () => createEmotionCache(direction),
    [direction],
  );
  const theme = useMemo(() => createAppTheme(direction), [direction]);

  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <AppErrorBoundary>
          <BrowserRouter basename={appBasename}>
            <Routes>
              <Route
                path="shared/:leadId/:token"
                element={<SharedLeadLayout />}
              >
                <Route index element={<SharedLeadPage />} />
              </Route>

              <Route path="*" element={<SharedLeadNotFound />} />
            </Routes>
          </BrowserRouter>
        </AppErrorBoundary>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default PublicApp;
