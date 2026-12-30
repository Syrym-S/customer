import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { useNavigate } from 'react-router-dom';
// react-router-dom: useNavigate — навигация и параметры маршрута

import { isNative } from '../config/platform';
// isNative — из platform
import { useSessionStore } from './session.store';
// useSessionStore — глобальное состояние

const LOGIN_ROUTE = '/auth/login';

/**
 * Вспомогательная функция: guard сессии use.
 *
 * @returns {*}
 */
export function useSessionGuard() {
   const navigate = useNavigate();

   const token = useSessionStore((state) => state.token);

   const isAuthorized = !isNative || Boolean(token);

   useEffect(() => {
      if (isAuthorized) {
         return;
      }

      navigate(LOGIN_ROUTE, { replace: true });
   }, [isAuthorized, navigate]);

   return isAuthorized;
}
