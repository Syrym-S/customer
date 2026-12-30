import { useEffect } from "react";
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { Box } from "@mui/material";
// MUI: Box — готовые элементы вёрстки
import { Outlet } from "react-router-dom";
// react-router-dom: Outlet — навигация и параметры маршрута
import { Header } from "../header/Header";
// Header — дочерний компонент
import { AppBreadcrumbs } from "../../router/AppBreadcrumbs";
// AppBreadcrumbs — дочерний компонент
import { DocumentTitleManager } from "../../router/DocumentTitleManager";
// DocumentTitleManager — дочерний компонент
import { ChatWidget } from "../chat-widget/ui/ChatWidget";
// ChatWidget — дочерний компонент
import { usePushNavigation } from "../customer-notifications/model/usePushNavigation";
// usePushNavigation — хук с логикой этого экрана
import { usePushNotificationsStore } from "../customer-notifications/model/push-notifications.store";
// usePushNotificationsStore — глобальное состояние

/**
 * Макет приложения.
 * @returns {JSX.Element}
 */
export function AppLayout() {
  usePushNavigation();

  const initPush = usePushNotificationsStore((state) => state.init);

  // Токен может смениться сам, поэтому его сверяют на каждом запуске, а не
  // только когда пользователь зайдёт в настройки.
  useEffect(() => {
    initPush().catch(() => {});
  }, [initPush]);

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <DocumentTitleManager />

      <Header />

      <Box
        component="main"
        sx={{
          ml: {
            xs: 0,
            sm: "max(20vw, 220px)",
          },
        }}
      >
        <AppBreadcrumbs />

        <Outlet />
      </Box>

      <ChatWidget />
    </Box>
  );
}
