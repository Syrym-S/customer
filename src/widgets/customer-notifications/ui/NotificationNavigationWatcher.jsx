import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { useNavigate } from 'react-router-dom';
// react-router-dom: useNavigate — навигация и параметры маршрута

import { navigateToNotificationLink } from '../model/notification-navigation';
// navigateToNotificationLink — из notification-navigation
import { useNotificationNavigationStore } from '../model/notification-navigation.store';
// useNotificationNavigationStore — глобальное состояние

/**
 * Компонент уведомления.
 * @returns {JSX.Element}
 */
export function NotificationNavigationWatcher() {
   const navigate = useNavigate();

   const pendingLink = useNotificationNavigationStore(
      (state) => state.pendingLink,
   );
   const clearPendingLink = useNotificationNavigationStore(
      (state) => state.clearPendingLink,
   );

   useEffect(() => {
      if (!pendingLink) {
         return;
      }

      clearPendingLink();
      navigateToNotificationLink({ link: pendingLink, navigate });
   }, [pendingLink, clearPendingLink, navigate]);

   return null;
}
