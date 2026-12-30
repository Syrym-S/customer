import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import i18n from '../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки
import L from 'leaflet';
// Leaflet: ядро карты (иконки, границы, проекции)
import 'leaflet/dist/leaflet.css';
// leaflet/dist/leaflet.css: подключение библиотеки

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
// leaflet/dist/images/marker-icon-2x.png: markerIcon2x
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// leaflet/dist/images/marker-icon.png: markerIcon
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
// leaflet/dist/images/marker-shadow.png: markerShadow

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
   iconRetinaUrl: markerIcon2x,
   iconUrl: markerIcon,
   shadowUrl: markerShadow,
});

/**
 * Карта маршрута заказа.
 *
 * @param {object} props
 * @param {Array} props.center
 * @param {number} props.zoom
 * @param {Array} [props.routePoints=[]]
 * @param {string} [props.fromLabel]
 * @param {string} [props.toLabel]
 * @returns {JSX.Element}
 */
export function LeadRouteLeafletMap({
   center,
   zoom,
   routePoints = [],
   fromLabel = i18n.t("common.fields.origin"),
   toLabel = i18n.t("common.fields.destination"),
}) {
   const containerRef = useRef(null);
   const mapRef = useRef(null);
   const polylineRef = useRef(null);
   const markersRef = useRef([]);

   useEffect(() => {
      if (!containerRef.current || mapRef.current) {
         return;
      }

      mapRef.current = L.map(containerRef.current, {
         zoomControl: true,
      }).setView(center, zoom);

      mapRef.current.attributionControl.setPrefix(
         '<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">Leaflet</a>',
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
         attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapRef.current);

      setTimeout(() => {
         mapRef.current?.invalidateSize();
      }, 100);
   }, [center, zoom]);

   useEffect(() => {
      if (!mapRef.current) {
         return;
      }

      polylineRef.current?.remove();
      polylineRef.current = null;

      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      if (!routePoints || routePoints.length < 2) {
         mapRef.current.setView(center, zoom);
         mapRef.current.invalidateSize();
         return;
      }

      polylineRef.current = L.polyline(routePoints, {
         color: '#1e88e5',
         weight: 5,
         opacity: 0.9,
      }).addTo(mapRef.current);

      const startPoint = routePoints[0];
      const endPoint = routePoints[routePoints.length - 1];

      const startMarker = L.marker(startPoint)
         .addTo(mapRef.current)
         .bindPopup(fromLabel);

      const endMarker = L.marker(endPoint)
         .addTo(mapRef.current)
         .bindPopup(toLabel);

      markersRef.current = [startMarker, endMarker];

      mapRef.current.fitBounds(polylineRef.current.getBounds(), {
         padding: [24, 24],
      });

      setTimeout(() => {
         mapRef.current?.invalidateSize();
      }, 100);
   }, [routePoints, center, zoom, fromLabel, toLabel]);

   useEffect(() => {
      return () => {
         polylineRef.current?.remove();

         markersRef.current.forEach((marker) => marker.remove());
         markersRef.current = [];

         if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
         }
      };
   }, []);

   return (
      <Box
         ref={containerRef}
         sx={{
            width: '100%',
            height: '100%',
         }}
      />
   );
}

LeadRouteLeafletMap.propTypes = {
   center: PropTypes.array.isRequired,
   zoom: PropTypes.number.isRequired,
   routePoints: PropTypes.array,
   fromLabel: PropTypes.string,
   toLabel: PropTypes.string,
};
