import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента

import { MODAL_TRANSITION_DURATION } from '../config/transitions';
// MODAL_TRANSITION_DURATION — из transitions

/**
 * Вспомогательная функция: closing while retained use.
 *
 * @param {*} value
 * @param {*} [duration]
 * @returns {*}
 */
export function useRetainedWhileClosing(
   value,
   duration = MODAL_TRANSITION_DURATION.exit,
) {
   const [retainedValue, setRetainedValue] = useState(value ?? null);

   useEffect(() => {
      if (value) {
         setRetainedValue(value);

         return undefined;
      }

      const timeoutId = window.setTimeout(() => {
         setRetainedValue(null);
      }, duration);

      return () => {
         window.clearTimeout(timeoutId);
      };
   }, [value, duration]);

   return value || retainedValue;
}
