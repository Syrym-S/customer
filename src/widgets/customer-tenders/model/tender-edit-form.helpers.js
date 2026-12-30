import {
   formatDateToTenderApiDateTime,
   parseTenderApiDateTime,
} from './tender.helpers';
// formatDateToTenderApiDateTime, parseTenderApiDateTime — из tender.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

/**
 * Вспомогательная функция: part даты pad.
 *
 * @param {*} value
 * @returns {string}
 */
function padDatePart(value) {
   return String(value).padStart(2, '0');
}

// The backend validates/stores this as Asia/Almaty wall-clock time, not UTC
// (see tender.helpers.js's parseTenderApiDateTime for why — do not "fix"
// this back to UTC). parseTenderApiDateTime resolves the string to the
// correct absolute instant; a datetime-local input displays local time to
// the viewer, so we read that instant back via the *local* getters here.
/**
 * Форматирует для показа input to time даты api.
 *
 * @param {*} value
 * @returns {string}
 */
function formatApiDateTimeToInput(value) {
   const date = parseTenderApiDateTime(value);

   if (!date) {
      return '';
   }

   const year = date.getFullYear();
   const month = padDatePart(date.getMonth() + 1);
   const day = padDatePart(date.getDate());
   const hours = padDatePart(date.getHours());
   const minutes = padDatePart(date.getMinutes());

   return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// A datetime-local input's value (e.g. "2026-09-08T19:00") has no timezone
// designator, so `new Date(value)` correctly parses it as the viewer's
// local time, giving the correct absolute instant. From there,
// formatDateToTenderApiDateTime re-expresses that instant as Asia/Almaty
// wall-clock time — what the backend actually validates against — mirroring
// CreateTenderModal.jsx's formatDateTimeForTenderApi.
/**
 * Форматирует для показа api to time даты input.
 *
 * @param {*} value
 * @returns {*}
 */
function formatInputDateTimeToApi(value) {
   if (!value) {
      return '';
   }

   return formatDateToTenderApiDateTime(new Date(value));
}

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeText(value) {
   if (value === null || value === undefined) {
      return '';
   }

   if (typeof value === 'object') {
      return normalizeLocationValue(value).replace(/\s+/g, ' ');
   }

   return String(value).trim().replace(/\s+/g, ' ');
}

/**
 * @param {object|string|null|undefined} value
 * @returns {string}
 */
export function normalizeLocationValue(value) {
   if (value === null || value === undefined) {
      return '';
   }

   if (typeof value === 'string') {
      return value.trim();
   }

   if (typeof value === 'number') {
      return String(value);
   }

   if (typeof value === 'object') {
      const preferredKeys = [
         'address',
         'fullAddress',
         'formatted_address',
         'location',
         'name',
         'title',
         'label',
         'value',
         'city',
         'region',
         'country',
      ];

      for (const key of preferredKeys) {
         if (typeof value[key] === 'string' && value[key].trim()) {
            return value[key].trim();
         }
      }

      return Object.values(value)
         .filter((item) => typeof item === 'string' && item.trim())
         .join(', ');
   }

   return '';
}

/**
 * Приводит к единому виду number.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeNumber(value) {
   if (value === '' || value === null || value === undefined) {
      return null;
   }

   const numberValue = Number(value);

   return Number.isNaN(numberValue) ? null : numberValue;
}

/**
 * Приводит к единому виду валюты.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCurrency(value) {
   const currency = normalizeText(value).toUpperCase();

   return currency || 'KZT';
}

/**
 * @param {object|null|undefined} tender
 * @returns {{ name: string, endDateTime: string, publicationType: string, maxParticipants: number, from_location: string, to_location: string, cargos: object[], summ: number|string, currency: string, vat: string }}
 */
export function createTenderEditForm(tender) {
   if (!tender) {
      return {
         name: '',
         endDateTime: '',
         publicationType: 'public',
         maxParticipants: 0,

         from_location: '',
         to_location: '',

         cargos: [],

         summ: '',
         currency: 'KZT',
         vat: i18n.t("common.fields.withoutVat"),
      };
   }

   const lead = tender.lead || {};

   return {
      name: tender.name || '',
      endDateTime: formatApiDateTimeToInput(
         tender.end_date_time || tender.endDateTime,
      ),
      publicationType: tender.publication_type || 'public',
      maxParticipants: tender.max_participants ?? 0,

      from_location: normalizeLocationValue(lead.from_location),
      to_location: normalizeLocationValue(lead.to_location),

      cargos: Array.isArray(lead.cargos) ? lead.cargos : [],

      summ: lead.summ ?? '',
      currency: normalizeCurrency(lead.currency),
      vat: lead.vat || i18n.t("common.fields.withoutVat"),
   };
}

/**
 * @param {ReturnType<typeof createTenderEditForm>} editForm
 * @param {object} currentTender
 * @returns {object}
 */
export function mapTenderEditFormToApi(editForm, currentTender) {
   const payload = {};

   const nextName = normalizeText(editForm.name);
   const currentName = normalizeText(currentTender.name);

   if (nextName !== currentName) {
      payload.name = nextName;
   }

   const nextEndDateTime = formatInputDateTimeToApi(editForm.endDateTime);
   const currentEndDateTime =
      currentTender.end_date_time || currentTender.endDateTime || '';

   if (nextEndDateTime && nextEndDateTime !== currentEndDateTime) {
      payload.end_date_time = nextEndDateTime;
   }

   const nextPublicationType = editForm.publicationType || 'public';
   const currentPublicationType = currentTender.publication_type || 'public';

   if (nextPublicationType !== currentPublicationType) {
      payload.publication_type = nextPublicationType;
   }

   const nextMaxParticipants =
      nextPublicationType === 'public'
         ? (normalizeNumber(editForm.maxParticipants) ?? 0)
         : 0;

   const currentMaxParticipants =
      normalizeNumber(currentTender.max_participants) ?? 0;

   if (nextMaxParticipants !== currentMaxParticipants) {
      payload.max_participants = nextMaxParticipants;
   }

   return payload;
}
