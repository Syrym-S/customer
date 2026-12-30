import { useEffect, useRef } from "react";
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import { useMap } from "react-leaflet";
// react-leaflet: useMap — карта и слои на ней
import L from "leaflet";
// Leaflet: ядро карты (иконки, границы, проекции)
import {
   buildFitBoundsKey,
   buildFitBoundsPoints,
} from "../model/customer-map.helpers";
// buildFitBoundsKey, buildFitBoundsPoints — из customer-map.helpers

/**
 * Компонент маршрута подгонки границ.
 *
 * @param {object} props
 * @param {Array} [props.routePoints]
 * @param {Array} [props.geoRoutePoints]
 * @param {Array} [props.routes]
 * @param {Array} [props.geoRoutes]
 * @param {Array} [props.markers=[]]
 * @param {string} [props.fitBoundsKey]
 * @param {Array} [props.fitBoundsPoints=[]]
 * @returns {JSX.Element}
 */
export function FitRouteBounds({
   routePoints,
   geoRoutePoints,
   routes,
   geoRoutes,
   markers = [],
   fitBoundsKey,
   fitBoundsPoints = [],
}) {
   const map = useMap();
   const fittedBoundsKeyRef = useRef(null);

   useEffect(() => {
      const points = buildFitBoundsPoints({
         fitBoundsPoints,
         routes,
         geoRoutes,
         routePoints,
         geoRoutePoints,
         markers,
      });

      if (points.length < 2) {
         return;
      }

      const actualBoundsKey = fitBoundsKey || buildFitBoundsKey(points);

      if (!actualBoundsKey) {
         return;
      }

      if (fittedBoundsKeyRef.current === actualBoundsKey) {
         return;
      }

      const bounds = L.latLngBounds(points);

      const timeoutId = setTimeout(() => {
         if (fittedBoundsKeyRef.current === actualBoundsKey) {
            return;
         }

         map.invalidateSize();

         map.fitBounds(bounds, {
            padding: [32, 32],
            maxZoom: 12,
            animate: false,
         });

         fittedBoundsKeyRef.current = actualBoundsKey;
      }, 250);

      return () => {
         clearTimeout(timeoutId);
      };
   }, [
      map,
      fitBoundsKey,
      fitBoundsPoints,
      routes,
      geoRoutes,
      routePoints,
      geoRoutePoints,
      markers,
   ]);

   return null;
}

FitRouteBounds.propTypes = {
   routePoints: PropTypes.array,
   geoRoutePoints: PropTypes.array,
   routes: PropTypes.array,
   geoRoutes: PropTypes.array,
   markers: PropTypes.array,
   fitBoundsKey: PropTypes.string,
   fitBoundsPoints: PropTypes.array,
};
