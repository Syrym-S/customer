import { AppLauncher } from '@capacitor/app-launcher';
// @capacitor/app-launcher: AppLauncher
import { isNative } from '../config/platform';
// isNative — из platform

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Приводит к единому виду телефона.
 *
 * @param {*} value
 * @returns {*}
 */
export function normalizePhone(value) {
   if (typeof value !== 'string' && typeof value !== 'number') {
      return '';
   }

   const raw = String(value).trim();

   if (!raw) {
      return '';
   }

   const withoutScheme = raw.replace(/^tel:/i, '').trim();
   const digits = withoutScheme.replace(/\D/g, '');

   if (!digits) {
      return '';
   }

   return withoutScheme.startsWith('+') ? `+${digits}` : digits;
}

/**
 * Приводит к единому виду email.
 *
 * @param {*} value
 * @returns {*}
 */
export function normalizeEmail(value) {
   if (typeof value !== 'string') {
      return '';
   }

   const email = value
      .trim()
      .replace(/^mailto:/i, '')
      .trim()
      .toLowerCase();

   if (!email || !EMAIL_RE.test(email)) {
      return '';
   }

   return email;
}

/**
 * Возвращает href телефона.
 *
 * @param {*} value
 * @returns {*}
 */
export function getPhoneHref(value) {
   const phone = normalizePhone(value);

   return phone ? `tel:${phone}` : '';
}

/**
 * Возвращает href email.
 *
 * @param {*} value
 * @param {object} [options]
 * @returns {string}
 */
export function getEmailHref(value, { subject = '', body = '' } = {}) {
   const email = normalizeEmail(value);

   if (!email) {
      return '';
   }

   const params = [];

   if (subject) {
      params.push(`subject=${encodeURIComponent(subject)}`);
   }

   if (body) {
      params.push(`body=${encodeURIComponent(body)}`);
   }

   return params.length ? `mailto:${email}?${params.join('&')}` : `mailto:${email}`;
}

/**
 * Открывает браузера in.
 *
 * @param {string} url
 * @returns {boolean}
 */
function openInBrowser(url) {
   try {
      window.location.href = url;

      return true;
   } catch {
      return false;
   }
}

export async function openContactUrl(url) {
   if (!url) {
      return false;
   }

   if (!isNative) {
      return openInBrowser(url);
   }

   try {
      const { completed } = await AppLauncher.openUrl({ url });

      if (completed) {
         return true;
      }

      return false;
   } catch {
      return openInBrowser(url);
   }
}

/**
 * Вспомогательная функция: click link contact handle.
 *
 * @param {*} event
 * @param {*} href
 * @returns {void}
 */
export function handleContactLinkClick(event, href) {
   event.stopPropagation();

   if (!isNative || !href) {
      return;
   }

   event.preventDefault();

   openContactUrl(href);
}

/**
 * Открывает телефона.
 *
 * @param {*} value
 * @returns {*}
 */
export function openPhone(value) {
   return openContactUrl(getPhoneHref(value));
}

/**
 * Открывает email.
 *
 * @param {*} value
 * @param {Array} options
 * @returns {*}
 */
export function openEmail(value, options) {
   return openContactUrl(getEmailHref(value, options));
}
