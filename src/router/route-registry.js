let appRoutes = [];

/**
 * Вспомогательная функция: routes app register.
 *
 * @param {*} routes
 * @returns {void}
 */
export function registerAppRoutes(routes) {
  appRoutes = Array.isArray(routes) ? routes : [];
}

/**
 * Возвращает routes app.
 *
 * @returns {*}
 */
export function getAppRoutes() {
  return appRoutes;
}
