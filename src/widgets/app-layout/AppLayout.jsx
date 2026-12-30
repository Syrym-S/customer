import { useEffect } from "react";
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { Box, CircularProgress } from "@mui/material";
// MUI: Box, CircularProgress — готовые элементы вёрстки
import { Outlet } from "react-router-dom";
// react-router-dom: Outlet — навигация и параметры маршрута
import { Header } from "../header/Header";
// Header — дочерний компонент
import { BottomNav } from "../app-nav/ui/BottomNav";
// BottomNav — дочерний компонент
import { AppBreadcrumbs } from "../../router/AppBreadcrumbs";
// AppBreadcrumbs — дочерний компонент
import { PageTransition } from "../../router/PageTransition";
// PageTransition — дочерний компонент
import { DocumentTitleManager } from "../../router/DocumentTitleManager";
// DocumentTitleManager — дочерний компонент
import { ChatWidget } from "../chat-widget/ui/ChatWidget";
// ChatWidget — дочерний компонент
import { usePushNavigation } from "../customer-notifications/model/usePushNavigation";
// usePushNavigation — хук с логикой этого экрана
import { NotificationNavigationWatcher } from "../customer-notifications/ui/NotificationNavigationWatcher";
// NotificationNavigationWatcher — дочерний компонент
import { usePushNotificationsStore } from "../customer-notifications/model/push-notifications.store";
// usePushNotificationsStore — глобальное состояние
import { useSessionGuard } from "../../shared/model/useSessionGuard";
// useSessionGuard — хук с логикой этого экрана
import { useAndroidBackButton } from "../../shared/model/useAndroidBackButton";
// useAndroidBackButton — хук с логикой этого экрана
import { useFeatureFlagsStore } from "../../shared/model/feature-flags.store";
// useFeatureFlagsStore — глобальное состояние
import { loadSupportContacts } from "../../shared/model/support-contacts.store";
// loadSupportContacts — глобальное состояние
import { BOTTOM_NAV_HEIGHT } from "../../shared/config/constants";
// BOTTOM_NAV_HEIGHT — из constants

/**
 * Макет приложения.
 * @returns {JSX.Element}
 */
export function AppLayout() {
  const isAuthorized = useSessionGuard();

  useAndroidBackButton();

  usePushNavigation();

  const initPush = usePushNotificationsStore((state) => state.init);
  const areFeatureFlagsLoaded = useFeatureFlagsStore((state) => state.isLoaded);
  const loadFeatureFlags = useFeatureFlagsStore((state) => state.load);

  useEffect(() => {
    if (!isAuthorized) {
      return;
    }

    loadFeatureFlags();
    loadSupportContacts();
  }, [isAuthorized, loadFeatureFlags]);

  // Токен может смениться сам, поэтому его сверяют на каждом запуске, а не
  // только когда пользователь зайдёт в настройки.
  useEffect(() => {
    if (!isAuthorized) {
      return;
    }

    initPush().catch(() => {});
  }, [initPush, isAuthorized]);

  if (!isAuthorized) {
    return null;
  }

  if (!areFeatureFlagsLoaded) {
    return (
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
    );
  }

  return (
    <Box sx={{ minHeight: "100dvh" }}>
      <NotificationNavigationWatcher />

      <DocumentTitleManager />

      <Header />

      <Box
        component="main"
        sx={{
          ml: {
            xs: 0,
            sm: "max(20vw, 220px)",
          },
          pb: {
            xs: `calc(${BOTTOM_NAV_HEIGHT}px + var(--safe-bottom))`,
            sm: 0,
          },
        }}
      >
        <AppBreadcrumbs />

        <PageTransition>
          <Outlet />
        </PageTransition>
      </Box>

      <ChatWidget />

      <BottomNav />
    </Box>
  );
}
