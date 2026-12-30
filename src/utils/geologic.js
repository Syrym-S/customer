import { apiClient } from '../shared/api/api-client';
// apiClient — из api-client

/**
 * Приводит к единому виду number.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeNumber(value) {
   if (value === null || value === undefined || value === '') {
      return null;
   }

   const numberValue = Number(value);

   return Number.isNaN(numberValue) ? null : numberValue;
}

/**
 * Приводит к единому виду точки геотрекинга.
 *
 * @param {*} point
 * @param {number} index
 * @returns {object|null}
 */
function normalizeGeoPoint(point, index) {
   const latitude = normalizeNumber(
      point?.latitude ?? point?.lat ?? point?.coords?.latitude,
   );

   const longitude = normalizeNumber(
      point?.longitude ?? point?.lng ?? point?.lon ?? point?.coords?.longitude,
   );

   if (latitude === null || longitude === null) {
      return null;
   }

   return {
      id: point?.id ?? point?._id ?? `${latitude}-${longitude}-${index}`,
      latitude,
      longitude,
      altitude: normalizeNumber(point?.altitude ?? point?.alt) ?? 0,
      recordedAt:
         point?.recorded_at ??
         point?.recordedAt ??
         point?.created_at ??
         point?.timestamp ??
         null,
      raw: point,
   };
}

// The geows-v2 websocket event carries the fix time next to `coords`, not
// inside it, so callers have to pass the event payload through. Older events
// (and the decoded polyline) have no time at all — then the caller decides on
// a fallback.
/**
 * Определяет at recorded event геотрекинга.
 *
 * @param {*} eventData
 * @returns {*}
 */
export function resolveGeoEventRecordedAt(eventData) {
   return (
      eventData?.recorded_at ??
      eventData?.recordedAt ??
      eventData?.created_at ??
      eventData?.timestamp ??
      eventData?.time ??
      null
   );
}

/**
 * Собирает точки геотрекинга live.
 *
 * @param {*} coords
 * @param {*} eventData
 * @returns {object}
 */
export function buildLiveGeoPoint(coords, eventData) {
   return {
      ...coords,
      recorded_at:
         resolveGeoEventRecordedAt(eventData) ?? new Date().toISOString(),
   };
}

/**
 * Приводит к единому виду points геотрекинга.
 *
 * @param {Array} points
 * @returns {*}
 */
export function normalizeGeoPoints(points) {
   return (points || [])
      .map(normalizeGeoPoint)
      .filter(Boolean)
      .sort((firstPoint, secondPoint) => {
         if (firstPoint.id !== null && secondPoint.id !== null) {
            return Number(firstPoint.id) - Number(secondPoint.id);
         }

         if (firstPoint.recordedAt && secondPoint.recordedAt) {
            return (
               new Date(firstPoint.recordedAt) -
               new Date(secondPoint.recordedAt)
            );
         }

         return 0;
      });
}

/**
 * Объединяет идентификатора by points геотрекинга.
 *
 * @param {Array} prevPoints
 * @param {Array} nextPoints
 * @returns {*}
 */
export function mergeGeoPointsById(prevPoints, nextPoints) {
   const pointsMap = new Map();

   [...prevPoints, ...nextPoints].forEach((point) => {
      pointsMap.set(String(point.id), point);
   });

   return Array.from(pointsMap.values()).sort((firstPoint, secondPoint) => {
      const firstId = Number(firstPoint.id);
      const secondId = Number(secondPoint.id);

      if (!Number.isNaN(firstId) && !Number.isNaN(secondId)) {
         return firstId - secondId;
      }

      if (firstPoint.recordedAt && secondPoint.recordedAt) {
         return (
            new Date(firstPoint.recordedAt) - new Date(secondPoint.recordedAt)
         );
      }

      return 0;
   });
}

/**
 * Вспомогательная функция: lng lat to точки геотрекинга.
 *
 * @param {*} point
 * @returns {Array}
 */
export function geoPointToLatLng(point) {
   return [point.latitude, point.longitude];
}

export const MIN_GEO_TRACK_POINTS = 2;

/**
 * Считает points геотрекинга distinct.
 *
 * @param {Array} points
 * @returns {*}
 */
export function countDistinctGeoPoints(points) {
   const positions = new Set(
      (points || []).map((point) => `${point.latitude},${point.longitude}`),
   );

   return positions.size;
}

/**
 * Проверяет movement track геотрекинга.
 *
 * @param {Array} points
 * @returns {*}
 */
export function hasGeoTrackMovement(points) {
   return countDistinctGeoPoints(points) >= MIN_GEO_TRACK_POINTS;
}

/**
 * Проверяет ответа API геотрекинга falsy.
 *
 * @param {*} response
 * @returns {*}
 */
function isFalsyGeoResponse(response) {
   return (
      !response ||
      response.success === false ||
      response.status === false ||
      response.error
   );
}

export async function fetchLeadGeoWsToken(leadId, type = 'read', { signal } = {}) {
   if (!leadId) {
      throw new Error('Lead ID is missing');
   }

   const response = await apiClient.post(
      '/geows/v1/token',
      {
         lead_id: leadId,
         type,
      },
      {
         signal,
      },
   );

   const data = response.data;

   if (isFalsyGeoResponse(data)) {
      throw new Error(data?.message || 'GeoWS token endpoint returned error');
   }

   if (!data?.token) {
      throw new Error('GeoWS token was not returned');
   }

   return data;
}
