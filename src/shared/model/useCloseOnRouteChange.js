import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import { useLocation } from 'react-router-dom';
// react-router-dom: useLocation — навигация и параметры маршрута

/**
 * @param {() => void} onRouteChange
 * @returns {void}
 */
export function useCloseOnRouteChange(onRouteChange) {
   const location = useLocation();
   const handlerRef = useRef(onRouteChange);
   const pathnameRef = useRef(location.pathname);

   useEffect(() => {
      handlerRef.current = onRouteChange;
   });

   useEffect(() => {
      if (pathnameRef.current === location.pathname) {
         return;
      }

      pathnameRef.current = location.pathname;
      handlerRef.current?.();
   }, [location.pathname]);
}
