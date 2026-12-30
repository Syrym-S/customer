import { getSessionHomeUrl, getSessionRestUrl } from '../model/session.store';
// getSessionHomeUrl, getSessionRestUrl — глобальное состояние
import { isNative } from '../config/platform';
// isNative — из platform

/**
 * Преобразует origin.
 *
 * @param {*} value
 * @returns {*}
 */
function toOrigin(value) {
   const raw = String(value || '').trim();

   if (!raw) {
      return '';
   }

   try {
      return new URL(raw).origin;
   } catch {
      return '';
   }
}

/**
 * Возвращает origins app known.
 *
 * @returns {boolean}
 */
export function getKnownAppOrigins() {
   const origins = [
      toOrigin(getSessionHomeUrl()),
      toOrigin(getSessionRestUrl()),
      toOrigin(window?.APP_DATA?.rest_url),
   ];

   if (!isNative) {
      origins.push(window?.location?.origin || '');
   }

   return origins.filter((origin, index) => origin && origins.indexOf(origin) === index);
}

/**
 * Возвращает origin app.
 *
 * @returns {*}
 */
export function getAppOrigin() {
   return getKnownAppOrigins()[0] || window?.location?.origin || '';
}
