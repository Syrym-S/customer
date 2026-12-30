import { isDraftLead, isLeadTripStarted } from './lead.helpers';
// isDraftLead, isLeadTripStarted — из lead.helpers

export const GEO_TRACKING_STATE_LOADING = 'loading';
export const GEO_TRACKING_STATE_TRACKED = 'tracked';
export const GEO_TRACKING_STATE_MISSING = 'missing';
export const GEO_TRACKING_STATE_NO_MOVEMENT = 'noMovement';
export const GEO_TRACKING_STATE_UNAVAILABLE = 'unavailable';

export const GEO_TRACKING_STATES = [
   GEO_TRACKING_STATE_LOADING,
   GEO_TRACKING_STATE_TRACKED,
   GEO_TRACKING_STATE_MISSING,
   GEO_TRACKING_STATE_NO_MOVEMENT,
   GEO_TRACKING_STATE_UNAVAILABLE,
];

const GEO_TRACKING_ABSENCE_STATES = [
   GEO_TRACKING_STATE_MISSING,
   GEO_TRACKING_STATE_NO_MOVEMENT,
];

export const GEO_TRACKING_NOTICE_MISSING = 'missing';
export const GEO_TRACKING_NOTICE_NO_MOVEMENT = 'noMovement';
export const GEO_TRACKING_NOTICE_NOT_STARTED = 'notStarted';
export const GEO_TRACKING_NOTICE_UNAVAILABLE = 'unavailable';

export const GEO_TRACKING_NOTICES = [
   GEO_TRACKING_NOTICE_MISSING,
   GEO_TRACKING_NOTICE_NO_MOVEMENT,
   GEO_TRACKING_NOTICE_NOT_STARTED,
   GEO_TRACKING_NOTICE_UNAVAILABLE,
];

const GEO_TRACKING_ABSENCE_NOTICES = [
   GEO_TRACKING_NOTICE_MISSING,
   GEO_TRACKING_NOTICE_NO_MOVEMENT,
   GEO_TRACKING_NOTICE_NOT_STARTED,
];

/**
 * @param {string|null|undefined} notice
 * @returns {boolean}
 */
export function isGeoTrackingAbsenceNotice(notice) {
   return GEO_TRACKING_ABSENCE_NOTICES.includes(notice);
}

const GEO_TRACKING_NOTICE_LABEL_KEYS = {
   [GEO_TRACKING_NOTICE_MISSING]: 'map.geoTracking.missing',
   [GEO_TRACKING_NOTICE_NO_MOVEMENT]: 'map.geoTracking.noMovement',
   [GEO_TRACKING_NOTICE_NOT_STARTED]: 'map.geoTracking.notStarted',
   [GEO_TRACKING_NOTICE_UNAVAILABLE]: 'map.geoTracking.unavailable',
};

const GEO_TRACKING_NOTICE_COLORS = {
   [GEO_TRACKING_NOTICE_MISSING]: 'error',
   [GEO_TRACKING_NOTICE_NO_MOVEMENT]: 'error',
   [GEO_TRACKING_NOTICE_NOT_STARTED]: 'error',
   [GEO_TRACKING_NOTICE_UNAVAILABLE]: 'warning',
};

/**
 * @param {string|null|undefined} notice
 * @returns {string}
 */
export function getGeoTrackingNoticeColor(notice) {
   return GEO_TRACKING_NOTICE_COLORS[notice] || 'error';
}

/**
 * @param {string|null|undefined} notice
 * @returns {string}
 */
export function getGeoTrackingNoticeLabelKey(notice) {
   return GEO_TRACKING_NOTICE_LABEL_KEYS[notice] || '';
}

/**
 * @param {object|null|undefined} lead
 * @param {string} geoTrackingState
 * @returns {string|null}
 */
export function resolveGeoTrackingNotice(lead, geoTrackingState) {
   if (geoTrackingState === GEO_TRACKING_STATE_UNAVAILABLE) {
      return GEO_TRACKING_NOTICE_UNAVAILABLE;
   }

   if (!GEO_TRACKING_ABSENCE_STATES.includes(geoTrackingState)) {
      return null;
   }

   if (isDraftLead(lead) || !isLeadTripStarted(lead?.status)) {
      return GEO_TRACKING_NOTICE_NOT_STARTED;
   }

   if (geoTrackingState === GEO_TRACKING_STATE_NO_MOVEMENT) {
      return GEO_TRACKING_NOTICE_NO_MOVEMENT;
   }

   return GEO_TRACKING_NOTICE_MISSING;
}
