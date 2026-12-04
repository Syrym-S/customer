import { useEffect, useState } from 'react';

import { MODAL_TRANSITION_DURATION } from '../config/transitions';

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
