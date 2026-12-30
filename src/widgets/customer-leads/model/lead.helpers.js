import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

export const LEAD_STATUS_LABEL_KEYS = {
   new: 'enums.leadStatus.new',
   add_driver: 'enums.leadStatus.add_driver',
   start_driver: 'enums.leadStatus.start_driver',
   start_loading: 'enums.leadStatus.start_loading',
   verification_loading: 'enums.leadStatus.verification_loading',
   start_unloading: 'enums.leadStatus.start_unloading',
   verification_unloading: 'enums.leadStatus.verification_unloading',
   sign_avr: 'enums.leadStatus.sign_avr',
   finished: 'enums.leadStatus.finished',
   cancelled: 'enums.leadStatus.cancelled',
   emergency_situation: 'enums.leadStatus.emergency_situation',
   finished_emergency_situation: 'enums.leadStatus.finished_emergency_situation',
};

const activeTrackingLeadStatuses = new Set([
   'start_driver',
   'start_loading',
   'verification_loading',
   'start_unloading',
   'verification_unloading',
   'sign_avr',
   'emergency_situation',
]);

/**
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isLeadTrackingActive(status) {
   return activeTrackingLeadStatuses.has(status);
}

const waitingForDriverLeadStatuses = new Set([
   'start_driver',
   'start_loading',
   'verification_loading',
   'start_unloading',
   'verification_unloading',
]);

/**
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isWaitingForDriverApplicable(status) {
   return waitingForDriverLeadStatuses.has(status);
}

const notStartedLeadStatuses = new Set(['new', 'add_driver']);

/**
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isLeadTripStarted(status) {
   return Boolean(status) && !notStartedLeadStatuses.has(status);
}

/**
 * Falls back through the raw API id spellings as well as the adapted one.
 *
 * @param {object|null|undefined} lead
 * @returns {string|number}
 */
export function getLeadId(lead) {
   return lead?.id || lead?._id || lead?.lead_id || lead?.leadId || '';
}

export const leadStatusStyles = {
   new: {
      borderColor: 'primary.main',
      color: 'primary.main',
      backgroundColor: 'rgba(33, 150, 243, 0.04)',
   },

   add_driver: {
      borderColor: 'info.main',
      color: 'info.main',
      backgroundColor: 'rgba(2, 136, 209, 0.06)',
   },

   start_driver: {
      borderColor: 'info.main',
      color: 'info.main',
      backgroundColor: 'rgba(2, 136, 209, 0.06)',
   },

   start_loading: {
      borderColor: 'warning.main',
      color: 'warning.main',
      backgroundColor: 'rgba(237, 108, 2, 0.06)',
   },

   verification_loading: {
      borderColor: 'success.main',
      color: 'success.main',
      backgroundColor: 'rgba(46, 125, 50, 0.06)',
   },

   start_unloading: {
      borderColor: 'secondary.main',
      color: 'secondary.main',
      backgroundColor: 'rgba(156, 39, 176, 0.06)',
   },

   verification_unloading: {
      borderColor: 'success.dark',
      color: 'success.dark',
      backgroundColor: 'rgba(27, 94, 32, 0.06)',
   },

   sign_avr: {
      borderColor: 'primary.main',
      color: 'primary.main',
      backgroundColor: 'rgba(33, 150, 243, 0.04)',
   },

   finished: {
      borderColor: 'grey.400',
      color: 'text.secondary',
      backgroundColor: 'grey.100',
   },

   cancelled: {
      borderColor: 'error.main',
      color: 'error.main',
      backgroundColor: 'rgba(211, 47, 47, 0.06)',
   },

   emergency_situation: {
      borderColor: 'error.main',
      color: 'error.main',
      backgroundColor: 'rgba(211, 47, 47, 0.06)',
   },

   finished_emergency_situation: {
      borderColor: 'warning.main',
      color: 'warning.main',
      backgroundColor: 'rgba(237, 108, 2, 0.06)',
   },
};

/**
 * @param {string|null|undefined} status
 * @returns {string}
 */
export function getLeadStatusLabel(status) {
   const key = LEAD_STATUS_LABEL_KEYS[status];

   return (key && i18n.t(key)) || status || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @returns {Array<{ value: string, label: string }>}
 */
export function getLeadStatusFilterOptions() {
   return Object.entries(LEAD_STATUS_LABEL_KEYS).map(([value, key]) => ({
      label: i18n.t(key),
      value,
   }));
}

// Terminal statuses: an order in one of these is no longer in progress and is
// absent from the active list that `/customer/v1/leads` serves.
export const archivedLeadStatuses = [
   'finished',
   'cancelled',
   'finished_emergency_situation',
];

/**
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isArchivedLeadStatus(status) {
   return archivedLeadStatuses.includes(String(status || '').toLowerCase());
}

/**
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isActiveLeadStatus(status) {
   return !isArchivedLeadStatus(status);
}

// The status dropdown must not offer a status the current list can never
// contain: picking "finished" while the active list is shown yields nothing.
/**
 * @returns {Array<{ value: string, label: string }>}
 */
export function getActiveLeadStatusFilterOptions() {
   return getLeadStatusFilterOptions().filter((option) =>
      isActiveLeadStatus(option.value),
   );
}

/**
 * @param {string|null|undefined} status
 * @returns {object}
 */
export function getLeadStatusStyles(status) {
   return leadStatusStyles[status] || leadStatusStyles.new;
}

export const DRAFT_STATUS_LABEL_KEY = 'enums.leadStatus.draft';

const draftStatusStyle = {
   borderColor: 'grey.500',
   color: 'text.secondary',
   backgroundColor: 'grey.200',
};

export const WAITING_DRIVER_STATUS_LABEL_KEY = 'enums.leadStatus.waiting_driver';

const waitingDriverStatusStyle = {
   borderColor: 'warning.main',
   color: 'warning.main',
   backgroundColor: 'rgba(237, 108, 2, 0.06)',
};

/**
 * Проверяет статуса водителя for waiting.
 *
 * @param {*} lead
 * @param {boolean} isWaitingForDriver
 * @returns {boolean}
 */
function isWaitingForDriverStatus(lead, isWaitingForDriver) {
   return Boolean(isWaitingForDriver) && isWaitingForDriverApplicable(lead?.status);
}

/**
 * @param {object|null|undefined} lead
 * @param {{ isWaitingForDriver?: boolean }} [options]
 * @returns {string}
 */
export function getDisplayLeadStatusLabel(lead, { isWaitingForDriver = false } = {}) {
   if (isDraftLead(lead)) {
      return i18n.t(DRAFT_STATUS_LABEL_KEY);
   }

   if (isWaitingForDriverStatus(lead, isWaitingForDriver)) {
      return i18n.t(WAITING_DRIVER_STATUS_LABEL_KEY);
   }

   return getLeadStatusLabel(lead?.status);
}

/**
 * @param {object|null|undefined} lead
 * @param {{ isWaitingForDriver?: boolean }} [options]
 * @returns {object}
 */
export function getDisplayLeadStatusStyles(lead, { isWaitingForDriver = false } = {}) {
   if (isDraftLead(lead)) {
      return draftStatusStyle;
   }

   if (isWaitingForDriverStatus(lead, isWaitingForDriver)) {
      return waitingDriverStatusStyle;
   }

   return getLeadStatusStyles(lead?.status);
}

// Resolves the theme-path `color` of a status (e.g. 'success.dark') to a
// literal color string, for consumers that can't take theme paths (Leaflet).
/**
 * @param {string|null|undefined} status
 * @param {object} theme
 * @returns {string}
 */
export function getLeadStatusColorValue(status, theme) {
   const path = getLeadStatusStyles(status).color;

   const value = path
      .split('.')
      .reduce((node, key) => node?.[key], theme.palette);

   return typeof value === 'string' ? value : theme.palette.primary.main;
}

// Moved here from factorings.helpers.js — this is a lead-status helper, not
// a factoring one; it lived there unused until the AVR flow needed it.
/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isFinishedLead(lead) {
   return String(lead?.status || '').toLowerCase() === 'finished';
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isSignAvrLead(lead) {
   return String(lead?.status || '').toLowerCase() === 'sign_avr';
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isCancelledLead(lead) {
   return String(lead?.status || '').toLowerCase() === 'cancelled';
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isEmergencyLead(lead) {
   return String(lead?.status || '').toLowerCase() === 'emergency_situation';
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isFinishedEmergencyLead(lead) {
   return (
      String(lead?.status || '').toLowerCase() ===
      'finished_emergency_situation'
   );
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isDraftLead(lead) {
   return lead?.is_draft === true;
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function canEditGracePeriod(lead) {
   return (
      !isCancelledLead(lead) &&
      !isFinishedLead(lead) &&
      !isEmergencyLead(lead) &&
      !isFinishedEmergencyLead(lead)
   );
}

const EMPTY_LOCATION_PLACEHOLDER_KEY = 'common.empty.notSpecifiedN';

/**
 * Проверяет значения location.
 *
 * @param {*} location
 * @returns {boolean}
 */
function hasLocationValue(location) {
   if (!location) {
      return false;
   }

   if (typeof location === 'string') {
      const trimmed = location.trim();

      return trimmed !== '' && trimmed !== i18n.t(EMPTY_LOCATION_PLACEHOLDER_KEY);
   }

   if (typeof location === 'object') {
      return Boolean(
         location.address || location.city || location.region || location.country,
      );
   }

   return false;
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function isDraftPublishable(lead) {
   const hasFromLocation = hasLocationValue(lead?.from_location);
   const hasToLocation = hasLocationValue(lead?.to_location);
   const hasCargo = Array.isArray(lead?.cargos) && lead.cargos.length > 0;

   return hasFromLocation && hasToLocation && hasCargo;
}

/**
 * Accepts both the adapted lead and a raw one: the search endpoint returns
 * `forwarder` as a plain company-name string.
 *
 * @param {object|null|undefined} lead
 * @param {string} [fallback]
 * @returns {string}
 */
export function getLeadForwarderLabel(
   lead,
   fallback = i18n.t('common.empty.notSpecifiedM'),
) {
   const forwarder = lead?.forwarder;

   if (!forwarder) {
      return fallback;
   }

   if (typeof forwarder === 'string') {
      return forwarder.trim() || fallback;
   }

   const companyName = forwarder.companyName || '';

   if (String(companyName).trim()) {
      return String(companyName).trim();
   }

   const personName = forwarder.fullName || '';

   return String(personName).trim() || fallback;
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatLeadDate(value) {
   return formatApiDateTime(value, i18n.t("common.empty.notSpecifiedN"));
}

