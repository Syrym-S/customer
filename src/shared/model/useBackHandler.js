import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента

import { isNative } from '../config/platform';
// isNative — из platform
import { pushBackHandler } from './back-handlers';
// pushBackHandler — из back-handlers

/**
 * Вспомогательная функция: handler back use.
 *
 * @param {Function} handler
 * @returns {*}
 */
export function useBackHandler(handler) {
   const handlerRef = useRef(handler);

   handlerRef.current = handler;

   const isActive = isNative && Boolean(handler);

   useEffect(() => {
      if (!isActive) {
         return undefined;
      }

      return pushBackHandler(() => {
         handlerRef.current?.();
      });
   }, [isActive]);
}
