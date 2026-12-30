import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { Outlet } from 'react-router-dom';
// react-router-dom: Outlet — навигация и параметры маршрута
import { InviteProvider } from './context/InviteContext';
// InviteProvider — из InviteContext
import AuthLocaleProvider from './i18n/AuthLocaleProvider';
// AuthLocaleProvider — дочерний компонент
import { loadSupportContacts } from '../shared/model/support-contacts.store';
// loadSupportContacts — глобальное состояние

/**
 * Компонент приложения авторизации.
 * @returns {JSX.Element}
 */
export default function AuthApp() {
  useEffect(() => {
    loadSupportContacts();
  }, []);

  return (
    <AuthLocaleProvider role="customer">
      <InviteProvider>
        <Outlet />
      </InviteProvider>
    </AuthLocaleProvider>
  );
}
