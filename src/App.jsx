import { useEffect, useMemo } from "react";
import { CacheProvider } from "@emotion/react";
import { useTranslation } from "react-i18next";
import { Box, CircularProgress, CssBaseline, ThemeProvider } from "@mui/material";
import { createAppTheme } from "./theme/theme";
import { createEmotionCache } from "./theme/createEmotionCache";
import { getLanguageDirection } from "./shared/i18n/language";
import { NotificationsColumn } from "./shared/ui/NotificationsColumn";
import { MobileViewportModal } from "./shared/ui/MobileViewportModal";
import { ContractGateModal } from "./shared/ui/ContractGateModal";
import { UserAgreementGateModal } from "./shared/ui/UserAgreementGateModal";
import { AppUpdateModal } from "./widgets/app-update/ui/AppUpdateModal";
import { useContractGate } from "./shared/model/useContractGate";
import { useContractStore } from "./shared/model/contract.store";
import { useUserAgreementGate } from "./shared/model/useUserAgreementGate";
import { useUserAgreementStore } from "./shared/model/user-agreement.store";
import { useLanguagesStore } from "./shared/model/languages.store";
import { router } from "./router/router";
import { RouterProvider } from "react-router-dom";
import { appBasename } from "./shared/api/api-client";
import { isNative } from "./shared/config/platform";
import { useSessionStore } from "./shared/model/session.store";

const AUTH_PATH_PREFIX = "/auth";

function isAuthPathname() {
  if (isNative) {
    return (window?.location?.hash || "")
      .replace(/^#/, "")
      .startsWith(AUTH_PATH_PREFIX);
  }

  const basename = appBasename === "/" ? "" : appBasename;
  const pathname = window?.location?.pathname || "/";

  return pathname.slice(basename.length).startsWith(AUTH_PATH_PREFIX);
}

function App() {
  const sessionToken = useSessionStore((state) => state.token);

  const isAuthRoute = isAuthPathname() || (isNative && !sessionToken);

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

  // Holds off mounting the router (and the data-fetching effects of the
  // tenders/factorings/leads/profile/notifications providers it renders)
  // until the first contract check resolves — otherwise those requests fire
  // immediately on mount and race ahead of the mocked check's artificial
  // delay, bypassing the apiClient contract-gate interceptor entirely.
  const hasValidContract = useContractGate({ enabled: !isAuthRoute });
  // Read via the store hook (not a module const) so a later
  // refreshFeatureFlags() poll re-renders this instead of being read once
  // and going stale.
  const isContractGateEnabled = useContractStore((state) => state.isContractGateEnabled);

  const isUserAgreementActual = useUserAgreementGate({ enabled: !isAuthRoute });
  const isUserAgreementGateEnabled = useUserAgreementStore(
    (state) => state.isGateEnabled,
  );

  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppUpdateModal />
        {!isAuthRoute &&
        ((isContractGateEnabled && hasValidContract === null) ||
          (isUserAgreementGateEnabled && isUserAgreementActual === null)) ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "100dvh",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <RouterProvider router={router} />
            <NotificationsColumn />
            {!isAuthRoute && <MobileViewportModal />}
            {!isAuthRoute && <ContractGateModal />}
            {!isAuthRoute && <UserAgreementGateModal />}
          </>
        )}
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
