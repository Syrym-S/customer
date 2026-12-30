import { normalizeLocationValue } from '../../customer-leads/model/lead-edit-form.helpers';
// normalizeLocationValue — из lead-edit-form.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

const DRIVER_FACING_DEFAULT = 'right';
const DRIVER_FACING_MIN_SHIFT_METERS = 25;
const METERS_PER_LONGITUDE_DEGREE = 111320;

/**
 * @param {number[][]|null|undefined} points
 * @returns {'left'|'right'}
 */
export function resolveDriverFacing(points) {
   if (!Array.isArray(points) || points.length < 2) {
      return DRIVER_FACING_DEFAULT;
   }

   const lastIndex = points.length - 1;
   const currentPoint = points[lastIndex];

   if (!Array.isArray(currentPoint)) {
      return DRIVER_FACING_DEFAULT;
   }

   for (let index = lastIndex - 1; index >= 0; index -= 1) {
      const previousPoint = points[index];

      if (!Array.isArray(previousPoint)) {
         continue;
      }

      const latitudeRadians =
         (((currentPoint[0] + previousPoint[0]) / 2) * Math.PI) / 180;

      const shiftMeters =
         (currentPoint[1] - previousPoint[1]) *
         METERS_PER_LONGITUDE_DEGREE *
         Math.cos(latitudeRadians);

      if (Math.abs(shiftMeters) >= DRIVER_FACING_MIN_SHIFT_METERS) {
         return shiftMeters < 0 ? 'left' : DRIVER_FACING_DEFAULT;
      }
   }

   return DRIVER_FACING_DEFAULT;
}

/**
 * @param {{ id?: string|number }|null|undefined} marker
 * @returns {{ kind: string, label: string }}
 */
export function getMarkerVisual(marker) {
   const id = String(marker?.id ?? '');

   if (id === 'geo-current-point') {
      return { kind: 'driver', label: '' };
   }

   if (id === 'from' || /route-start$/.test(id)) {
      return { kind: 'start', label: i18n.t("route.markerA") };
   }

   if (id === 'to' || /route-end$/.test(id)) {
      return { kind: 'end', label: i18n.t("route.markerB") };
   }

   const waypointMatch = id.match(/waypoint-(\d+)$/);

   if (waypointMatch) {
      return { kind: 'transit', label: String(Number(waypointMatch[1]) + 1) };
   }

   return { kind: 'default', label: '' };
}

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export function hasCoordinate(value) {
   return value !== null && value !== undefined && value !== '';
}

/**
 * @param {object|null|undefined} location
 * @returns {number[]|null}
 */
export function getLocationPoint(location) {
   if (!location || typeof location !== 'object') {
      return null;
   }

   const lat = location.lat ?? location.latitude;
   const lon = location.lon ?? location.lng ?? location.longitude;

   if (!hasCoordinate(lat) || !hasCoordinate(lon)) {
      return null;
   }

   return [Number(lat), Number(lon)];
}

/**
 * @param {object|null|undefined} lead
 * @returns {object[]}
 */
export function getLeadWaypoints(lead) {
   const waypoints =
      lead?.waypoints ||
      lead?.raw?.route?.waypoints ||
      lead?.raw?.waypoints ||
      [];

   return Array.isArray(waypoints) ? waypoints : [];
}

/**
 * @param {object|string|null|undefined} value
 * @param {string} fallback
 * @returns {string}
 */
export function formatMapLocation(value, fallback) {
   return normalizeLocationValue(value) || fallback;
}

/**
 * @param {object|null|undefined} driver
 * @returns {string}
 */
export function formatDriverName(driver) {
   return driver?.person_fio || i18n.t("map.driverNotSpecified");
}

/**
 * @param {object|null|undefined} driver
 * @returns {string}
 */
export function formatDriverPhone(driver) {
   return driver?.person_phone || '';
}

/**
 * @param {string|null|undefined} phone
 * @returns {string}
 */
export function normalizePhoneHref(phone) {
   if (!phone) {
      return '';
   }

   const normalizedPhone = String(phone).replace(/[^\d+]/g, '');

   if (!normalizedPhone) {
      return '';
   }

   return normalizedPhone.startsWith('+')
      ? normalizedPhone
      : `+${normalizedPhone}`;
}

/**
 * @param {object|null|undefined} lead
 * @param {number[][]} [routePoints]
 * @returns {object[]}
 */
export function buildLeadRouteMarkers(lead, routePoints = []) {
   const markers = [];
   const leadId = lead?.id || 'lead';

   const fromPoint = getLocationPoint(lead?.from_location);
   const toPoint = getLocationPoint(lead?.to_location);

   if (fromPoint) {
      markers.push({
         id: `${leadId}-route-start`,
         position: fromPoint,
         title: i18n.t("route.pointA"),
         description: formatMapLocation(
            lead.from_location,
            i18n.t("route.originNotSpecified"),
         ),
      });
   } else if (routePoints.length >= 2) {
      markers.push({
         id: `${leadId}-route-start`,
         position: routePoints[0],
         title: i18n.t("route.pointA"),
         description: formatMapLocation(
            lead?.from_location,
            i18n.t("route.originNotSpecified"),
         ),
      });
   }

   getLeadWaypoints(lead).forEach((waypoint, index) => {
      const point = getLocationPoint(waypoint);

      if (!point) {
         return;
      }

      markers.push({
         id: `${leadId}-route-waypoint-${index}`,
         position: point,
         title: i18n.t("route.waypoint", { index: index + 1 }),
         description: formatMapLocation(
            waypoint,
            i18n.t("route.waypoint", { index: index + 1 }),
         ),
      });
   });

   if (toPoint) {
      markers.push({
         id: `${leadId}-route-end`,
         position: toPoint,
         title: i18n.t("route.pointB"),
         description: formatMapLocation(lead.to_location, i18n.t("route.destinationNotSpecified")),
      });
   } else if (routePoints.length >= 2) {
      markers.push({
         id: `${leadId}-route-end`,
         position: routePoints[routePoints.length - 1],
         title: i18n.t("route.pointB"),
         description: formatMapLocation(lead?.to_location, i18n.t("route.destinationNotSpecified")),
      });
   }

   return markers;
}

/**
 * @param {unknown} point
 * @returns {boolean}
 */
export function isValidMapPoint(point) {
   if (!Array.isArray(point) || point.length < 2) {
      return false;
   }

   const lat = Number(point[0]);
   const lng = Number(point[1]);

   return Number.isFinite(lat) && Number.isFinite(lng);
}

/**
 * @param {Array<number|string>} point
 * @returns {number[]}
 */
export function normalizeMapPoint(point) {
   return [Number(point[0]), Number(point[1])];
}

/**
 * @param {{ fitBoundsPoints?: number[][], routes?: object[], geoRoutes?: object[], routePoints?: number[][], geoRoutePoints?: number[][], markers?: object[] }} input
 * @returns {number[][]}
 */
export function buildFitBoundsPoints({
   fitBoundsPoints = [],
   routes = [],
   geoRoutes = [],
   routePoints = [],
   geoRoutePoints = [],
   markers = [],
}) {
   if (fitBoundsPoints.length) {
      return fitBoundsPoints.filter(isValidMapPoint).map(normalizeMapPoint);
   }

   const routesPoints = routes.flatMap((route) => route.points || []);
   const geoRoutesPoints = geoRoutes.flatMap((route) => route.points || []);
   const markerPoints = markers
      .map((marker) => marker.position)
      .filter(Boolean);

   return [
      ...routesPoints,
      ...geoRoutesPoints,
      ...routePoints,
      ...geoRoutePoints,
      ...markerPoints,
   ]
      .filter(isValidMapPoint)
      .map(normalizeMapPoint);
}

/**
 * @param {number[][]} [points]
 * @returns {string}
 */
export function buildFitBoundsKey(points = []) {
   return points.map((point) => point.join(',')).join('|');
}
