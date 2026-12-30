import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

/**
 * @param {object|null|undefined} advertisement
 * @returns {boolean}
 */
export function isAdvertisementClosed(advertisement) {
   return Boolean(advertisement?.closedAt);
}

/**
 * @param {object|null|undefined} advertisement
 * @returns {string}
 */
export function getAdvertisementStatusLabel(advertisement) {
   return isAdvertisementClosed(advertisement)
      ? i18n.t('advertisements.status.closed')
      : i18n.t('advertisements.status.active');
}

/**
 * @param {object|null|undefined} advertisement
 * @returns {string}
 */
export function getAdvertisementStatusColor(advertisement) {
   return isAdvertisementClosed(advertisement) ? 'text.disabled' : 'success.main';
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatAdvertisementScheduleDateTime(value) {
   if (!value || typeof value !== 'string') {
      return '';
   }

   const [datePart, timePart = ''] = value.replace('T', ' ').split(' ');
   const [year, month, day] = datePart.split('-');

   if (!year || !month || !day) {
      return '';
   }

   const time = timePart.slice(0, 5);
   const date = `${day}.${month}.${year}`;

   return time ? `${date}, ${time}` : date;
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatAdvertisementScheduleDate(value) {
   return formatAdvertisementScheduleDateTime(value).split(',')[0].trim();
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatAdvertisementDateTime(value) {
   return formatApiDateTime(value);
}

/**
 * @returns {string}
 */
export function getCurrentAdvertisementDateTime() {
   const date = new Date();
   const pad = (value) => String(value).padStart(2, '0');

   return [
      [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-'),
      [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(':'),
   ].join(' ');
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getAdvertisementLeadNumberLabel(lead) {
   const number = Number(lead?.num);

   return Number.isFinite(number) && number > 0 ? `№${number}` : '';
}

/**
 * @param {number|string|null|undefined} value
 * @param {string|null|undefined} currency
 * @returns {string}
 */
export function formatAdvertisementAmount(value, currency) {
   const price = Number(value);

   if (!Number.isFinite(price) || price <= 0) {
      return '';
   }

   const amount = formatAmount(price);

   return amount ? `${amount} ${currency || 'KZT'}` : '';
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getAdvertisementPriceLabel(lead) {
   return formatAdvertisementAmount(lead?.price, lead?.currency);
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getAdvertisementVatLabel(lead) {
   const vat = lead?.vat;

   if (vat === null || vat === undefined || vat === '') {
      return '';
   }

   if (typeof vat === 'boolean') {
      return vat
         ? i18n.t('common.fields.withVat')
         : i18n.t('common.fields.withoutVat');
   }

   return String(vat);
}

/**
 * @param {object|null|undefined} cargo
 * @returns {string}
 */
export function getAdvertisementCargoDimensionsLabel(cargo) {
   const length = Number(cargo?.lengthCm);
   const width = Number(cargo?.widthCm);
   const height = Number(cargo?.heightCm);

   const hasAll = [length, width, height].every(
      (value) => Number.isFinite(value) && value > 0,
   );

   if (!hasAll) {
      return '';
   }

   return i18n.t('common.units.dimensionsCm', { length, width, height });
}

/**
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export function getAdvertisementWeightLabel(value) {
   const weight = Number(value);

   if (!Number.isFinite(weight) || weight <= 0) {
      return '';
   }

   return i18n.t('common.units.kg', { value: formatAmount(weight) || weight });
}

/**
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export function getAdvertisementVolumeLabel(value) {
   const volume = Number(value);

   if (!Number.isFinite(volume) || volume <= 0) {
      return '';
   }

   return i18n.t('common.units.m3', { value: volume });
}

/**
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export function getAdvertisementGracePeriodLabel(value) {
   const days = Number(value);

   if (!Number.isFinite(days) || days <= 0) {
      return '';
   }

   return i18n.t('common.units.days', { count: days });
}

/**
 * @param {object|null|undefined} cargo
 * @returns {string}
 */
export function getAdvertisementTnvedLabel(cargo) {
   const code = String(cargo?.tnved?.code ?? '').trim();

   if (!code) {
      return '';
   }

   const name = String(cargo?.tnved?.name ?? '').trim();

   return name ? `${code} — ${name}` : code;
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getAdvertisementRouteLabel(lead) {
   const from = lead?.fromLocation || i18n.t('common.empty.notSpecifiedN');
   const to = lead?.toLocation || i18n.t('common.empty.notSpecifiedN');

   return `${from} — ${to}`;
}
