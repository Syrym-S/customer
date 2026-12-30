import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useMapEvents } from 'react-leaflet';
// react-leaflet: useMapEvents — карта и слои на ней

/**
 * Компонент карты.
 *
 * @param {object} props
 * @param {Function} [props.onMapClick]
 * @returns {JSX.Element}
 */
export function MapClickHandler({ onMapClick }) {
   useMapEvents({
      click(event) {
         if (!onMapClick) {
            return;
         }

         onMapClick(event.latlng);
      },
   });

   return null;
}

MapClickHandler.propTypes = {
   onMapClick: PropTypes.func,
};
