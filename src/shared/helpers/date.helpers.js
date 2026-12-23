import i18n from '../i18n';

export const APP_TIMEZONE = 'Asia/Almaty';

const DATE_LOCALE_BY_LANGUAGE = {
   ru: 'ru-RU',
   kk: 'kk-KZ',
   en: 'en-US',
};

export function getDateLocale() {
   const language = i18n.resolvedLanguage || i18n.language || 'ru';

   return DATE_LOCALE_BY_LANGUAGE[language] || DATE_LOCALE_BY_LANGUAGE.ru;
}

export function parseApiDate(value) {
   if (value === null || value === undefined || value === '') {
      return null;
   }

   if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
   }

   if (typeof value === 'number') {
      const fromNumber = new Date(value);

      return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
   }

   let raw = value;
   let timezone = '';

   if (typeof value === 'object') {
      raw = value.date || value.datetime || value.value || '';
      timezone = value.timezone || '';
   }

   if (typeof raw !== 'string') {
      return null;
   }

   let text = raw
      .trim()
      .replace(' ', 'T')
      .replace(/(\.\d{3})\d+/, '$1');

   if (!text) {
      return null;
   }

   if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      text = `${text}T00:00:00`;
   }

   const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(text);
   const isUtc = !timezone || timezone === 'UTC';

   const date = new Date(hasZone || !isUtc ? text : `${text}Z`);

   return Number.isNaN(date.getTime()) ? null : date;
}

export function toApiTimestamp(value) {
   const date = parseApiDate(value);

   return date ? date.getTime() : null;
}

export function formatApiDateTime(value, fallback = '') {
   const date = parseApiDate(value);

   if (!date) {
      return fallback;
   }

   return date.toLocaleString(getDateLocale(), {
      timeZone: APP_TIMEZONE,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
   });
}

export function formatApiDate(value, fallback = '') {
   const date = parseApiDate(value);

   if (!date) {
      return fallback;
   }

   return date.toLocaleDateString(getDateLocale(), {
      timeZone: APP_TIMEZONE,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
   });
}

export function formatApiTime(value, fallback = '') {
   const date = parseApiDate(value);

   if (!date) {
      return fallback;
   }

   return date.toLocaleTimeString(getDateLocale(), {
      timeZone: APP_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
   });
}
