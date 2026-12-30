let handlers = [];

/**
 * Вспомогательная функция: handler back push.
 *
 * @param {Function} handler
 * @returns {*}
 */
export function pushBackHandler(handler) {
   handlers = [...handlers, handler];

   return function removeBackHandler() {
      handlers = handlers.filter((item) => item !== handler);
   };
}

/**
 * Вспомогательная функция: handler back top run.
 *
 * @returns {boolean}
 */
export function runTopBackHandler() {
   const handler = handlers[handlers.length - 1];

   if (!handler) {
      return false;
   }

   handlers = handlers.slice(0, -1);
   handler();

   return true;
}
