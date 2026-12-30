import { useEffect, useMemo } from "react";
// React: useEffect, useMemo — локальное состояние, эффекты и мемоизация компонента
import { CacheProvider } from "@emotion/react";
// Emotion: CacheProvider — настройка генерации стилей
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, CircularProgress, CssBaseline, ThemeProvider } from "@mui/material";
// MUI: Box, CircularProgress, CssBaseline, ThemeProvider — готовые элементы вёрстки
import { createAppTheme } from "./theme/theme";
// createAppTheme — из theme
import { createEmotionCache } from "./theme/createEmotionCache";
// createEmotionCache — вспомогательная функция модуля
import { getLanguageDirection } from "./shared/i18n/language";
// getLanguageDirection — из language
import { NotificationsColumn } from "./shared/ui/NotificationsColumn";
// NotificationsColumn — дочерний компонент
import { MobileViewportModal } from "./shared/ui/MobileViewportModal";
// MobileViewportModal — дочерний компонент
import { ContractGateModal } from "./shared/ui/ContractGateModal";
// ContractGateModal — дочерний компонент
import { useContractGate } from "./shared/model/useContractGate";
// useContractGate — хук с логикой этого экрана
import { useContractStore } from "./shared/model/contract.store";
// useContractStore — глобальное состояние
import { useLanguagesStore } from "./shared/model/languages.store";
// useLanguagesStore — глобальное состояние
import { subscribeProfileLanguageSync } from "./shared/model/profile-language.sync";
// subscribeProfileLanguageSync — из profile-language.sync
import { router } from "./router/router";
// router — вспомогательная функция модуля
import { RouterProvider } from "react-router-dom";
// react-router-dom: RouterProvider — навигация и параметры маршрута

/**
 * Компонент приложения.
 * @returns {JSX.Element}
 */
function App() {
  const { i18n } = useTranslation();
  const direction = getLanguageDirection(i18n.resolvedLanguage);

  const emotionCache = useMemo(
    () => createEmotionCache(direction),
    [direction],
  );
  const theme = useMemo(() => createAppTheme(direction), [direction]);

  useEffect(() => {
    useLanguagesStore.getState().loadLanguages();
  }, []);

  useEffect(() => subscribeProfileLanguageSync(), []);

  // Holds off mounting the router (and the data-fetching effects of the
  // tenders/factorings/leads/profile/notifications providers it renders)
  // until the first contract check resolves — otherwise those requests fire
  // immediately on mount and race ahead of the mocked check's artificial
  // delay, bypassing the apiClient contract-gate interceptor entirely.
  const hasValidContract = useContractGate();
  // Read via the store hook (not a module const) so a later
  // refreshFeatureFlags() poll re-renders this instead of being read once
  // and going stale.
  const isContractGateEnabled = useContractStore((state) => state.isContractGateEnabled);

  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {isContractGateEnabled && hasValidContract === null ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "100vh",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <RouterProvider router={router} />
            <NotificationsColumn />
            <MobileViewportModal />
            <ContractGateModal />
          </>
        )}
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
