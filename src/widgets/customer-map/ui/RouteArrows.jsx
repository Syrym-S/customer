import { useMemo, useState } from 'react';
// React: useMemo, useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Marker, useMap, useMapEvents } from 'react-leaflet';
// react-leaflet: Marker, useMap, useMapEvents — карта и слои на ней
import { getArrowIcon } from '../model/customer-map.constants';
// getArrowIcon — из customer-map.constants
import { buildArrowPlacements } from '../model/route-arrows.helpers';
// buildArrowPlacements — из route-arrows.helpers

/**
 * Компонент маршрута.
 *
 * @param {object} props
 * @param {Array} props.positions
 * @param {string} props.color
 * @returns {JSX.Element}
 */
export function RouteArrows({ positions, color }) {
   const map = useMap();
   const [zoom, setZoom] = useState(() => map.getZoom());

   useMapEvents({
      zoomend: () => setZoom(map.getZoom()),
   });

   const arrows = useMemo(
      () => buildArrowPlacements(map, positions, zoom),
      [map, positions, zoom],
   );

   return arrows.map((arrow, index) => (
      <Marker
         key={index}
         position={arrow.position}
         icon={getArrowIcon(color, arrow.angle)}
         interactive={false}
         keyboard={false}
         zIndexOffset={-1000}
      />
   ));
}

RouteArrows.propTypes = {
   positions: PropTypes.array.isRequired,
   color: PropTypes.string.isRequired,
};
