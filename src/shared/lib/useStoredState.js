import { useEffect, useState } from 'react';

function readStoredValue(key, fallbackValue, isValidValue) {
   try {
      const rawValue = window.localStorage.getItem(key);

      if (rawValue === null) {
         return fallbackValue;
      }

      const parsedValue = JSON.parse(rawValue);

      return isValidValue(parsedValue) ? parsedValue : fallbackValue;
   } catch {
      return fallbackValue;
   }
}

function writeStoredValue(key, value) {
   try {
      window.localStorage.setItem(key, JSON.stringify(value));

      return true;
   } catch {
      return false;
   }
}

export function useStoredState(key, fallbackValue, isValidValue = () => true) {
   const [value, setValue] = useState(() =>
      readStoredValue(key, fallbackValue, isValidValue),
   );

   useEffect(() => {
      writeStoredValue(key, value);
   }, [key, value]);

   return [value, setValue];
}
