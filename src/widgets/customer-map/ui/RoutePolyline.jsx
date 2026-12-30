import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Polyline } from 'react-leaflet';
// react-leaflet: Polyline — карта и слои на ней

/**
 * Компонент маршрута.
 *
 * @param {object} props
 * @param {Array} props.positions
 * @param {object} props.style
 * @param {Function} [props.onClick]
 * @param {React.ReactNode} [props.children]
 * @returns {JSX.Element}
 */
export function RoutePolyline({ positions, style, onClick, children }) {
   return (
      <>
         <Polyline positions={positions} pathOptions={style.casing} />

         <Polyline
            positions={positions}
            pathOptions={style.path}
            eventHandlers={onClick ? { click: onClick } : undefined}
         >
            {children}
         </Polyline>
      </>
   );
}

RoutePolyline.propTypes = {
   positions: PropTypes.array.isRequired,
   style: PropTypes.shape({
      path: PropTypes.object.isRequired,
      casing: PropTypes.object.isRequired,
   }).isRequired,
   onClick: PropTypes.func,
   children: PropTypes.node,
};
