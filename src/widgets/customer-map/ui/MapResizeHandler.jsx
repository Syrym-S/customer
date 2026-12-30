import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useMap } from 'react-leaflet';
// react-leaflet: useMap — карта и слои на ней

/**
 * Компонент карты.
 *
 * @param {object} props
 * @param {Array} props.center
 * @param {number} props.zoom
 * @param {number} props.markersCount
 * @param {number} props.routePointsCount
 * @returns {JSX.Element}
 */
export function MapResizeHandler({
   center,
   zoom,
   markersCount,
   routePointsCount,
}) {
   const map = useMap();

   useEffect(() => {
      const invalidate = () => {
         map.invalidateSize();
      };

      const firstTimeoutId = setTimeout(invalidate, 0);
      const secondTimeoutId = setTimeout(invalidate, 250);
      const thirdTimeoutId = setTimeout(invalidate, 600);

      return () => {
         clearTimeout(firstTimeoutId);
         clearTimeout(secondTimeoutId);
         clearTimeout(thirdTimeoutId);
      };
   }, [map, center, zoom, markersCount, routePointsCount]);

   useEffect(() => {
      const container = map.getContainer();

      const resizeObserver = new ResizeObserver(() => {
         map.invalidateSize();
      });

      resizeObserver.observe(container);

      return () => {
         resizeObserver.disconnect();
      };
   }, [map]);

   return null;
}

MapResizeHandler.propTypes = {
   center: PropTypes.array.isRequired,
   zoom: PropTypes.number.isRequired,
   markersCount: PropTypes.number.isRequired,
   routePointsCount: PropTypes.number.isRequired,
};
