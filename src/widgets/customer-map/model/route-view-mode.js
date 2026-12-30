import { MIN_GEO_TRACK_POINTS } from '../../../utils/geologic';
// MIN_GEO_TRACK_POINTS — из geologic

export const ROUTE_VIEW_MODE_ALL = 'all';
export const ROUTE_VIEW_MODE_PASSED = 'passed';
export const ROUTE_VIEW_MODE_PLANNED = 'planned';

export const ROUTE_VIEW_MODES = [
   ROUTE_VIEW_MODE_ALL,
   ROUTE_VIEW_MODE_PASSED,
   ROUTE_VIEW_MODE_PLANNED,
];

export const DEFAULT_ROUTE_VIEW_MODE = ROUTE_VIEW_MODE_ALL;

/**
 * @param {string} mode
 * @returns {boolean}
 */
export function isPlannedRouteVisible(mode) {
   return mode !== ROUTE_VIEW_MODE_PASSED;
}

/**
 * @param {string} mode
 * @returns {boolean}
 */
export function isPassedRouteVisible(mode) {
   return mode !== ROUTE_VIEW_MODE_PLANNED;
}

/**
 * @param {{ routes?: Array<{ points?: number[][] }>, routePoints?: number[][] }} input
 * @returns {boolean}
 */
export function hasPlannedRoutePath({ routes = [], routePoints = [] }) {
   if (routePoints.length >= 2) {
      return true;
   }

   return routes.some((route) => (route.points?.length || 0) >= 2);
}

/**
 * Считает points path distinct.
 *
 * @param {Array} [points]
 * @returns {string}
 */
function countDistinctPathPoints(points = []) {
   return new Set(points.map((point) => point.join(','))).size;
}

/**
 * @param {number[][]} [points]
 * @returns {boolean}
 */
export function hasTrackedPath(points = []) {
   return countDistinctPathPoints(points) >= MIN_GEO_TRACK_POINTS;
}

/**
 * @param {{ geoRoutes?: Array<{ points?: number[][] }>, geoRoutePoints?: number[][] }} input
 * @returns {boolean}
 */
export function hasPassedRoutePath({ geoRoutes = [], geoRoutePoints = [] }) {
   if (hasTrackedPath(geoRoutePoints)) {
      return true;
   }

   return geoRoutes.some((route) => hasTrackedPath(route.points));
}

/**
 * @param {{ fitBoundsPoints?: number[][], selectedLeadId?: string|number|null, visibleRoutes?: object[], visibleGeoRoutes?: object[], isFiltered?: boolean }} input
 * @returns {number[][]}
 */
export function resolveRouteViewFitBoundsPoints({
   fitBoundsPoints = [],
   selectedLeadId,
   visibleRoutes = [],
   visibleGeoRoutes = [],
   isFiltered = false,
}) {
   if (!fitBoundsPoints.length || !isFiltered || !selectedLeadId) {
      return fitBoundsPoints;
   }

   const visibleRoute = [...visibleRoutes, ...visibleGeoRoutes].find(
      (route) => String(route.id) === String(selectedLeadId),
   );

   return visibleRoute?.points?.length ? visibleRoute.points : [];
}
