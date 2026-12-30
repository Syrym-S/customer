import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента

/**
 * Читает значения сохранённого.
 *
 * @param {string} key
 * @param {*} fallbackValue
 * @param {boolean} isValidValue
 * @returns {*}
 */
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

/**
 * Записывает значения сохранённого.
 *
 * @param {string} key
 * @param {*} value
 * @returns {boolean}
 */
function writeStoredValue(key, value) {
   try {
      window.localStorage.setItem(key, JSON.stringify(value));

      return true;
   } catch {
      return false;
   }
}

/**
 * @template T
 * @param {string} key
 * @param {T} fallbackValue
 * @param {(value: unknown) => boolean} [isValidValue]
 * @returns {[T, import('react').object>]}
 */
export function useStoredState(key, fallbackValue, isValidValue = () => true) {
   const [value, setValue] = useState(() =>
      readStoredValue(key, fallbackValue, isValidValue),
   );

   useEffect(() => {
      writeStoredValue(key, value);
   }, [key, value]);

   return [value, setValue];
}
