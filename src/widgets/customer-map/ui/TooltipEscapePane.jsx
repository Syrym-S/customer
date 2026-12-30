import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import L from 'leaflet';
// Leaflet: ядро карты (иконки, границы, проекции)
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useMap } from 'react-leaflet';
// react-leaflet: useMap — карта и слои на ней
import { ROUTE_TOOLTIP_PANE_NAME } from '../model/customer-map.constants';
// ROUTE_TOOLTIP_PANE_NAME — из customer-map.constants

const SYNC_EVENTS = 'move viewreset zoomend';

/**
 * Компонент слоя вывода поверх карты подсказки.
 *
 * @param {object} props
 * @param {Element} [props.container]
 * @returns {JSX.Element}
 */
export function TooltipEscapePane({ container }) {
   const map = useMap();

   useEffect(() => {
      if (!container) {
         return undefined;
      }

      const pane =
         map.getPane(ROUTE_TOOLTIP_PANE_NAME) ||
         map.createPane(ROUTE_TOOLTIP_PANE_NAME, container);

      pane.style.zIndex = 1000;
      pane.style.pointerEvents = 'none';

      const mapPane = map.getPane('mapPane');

      function syncPanePosition() {
         L.DomUtil.setPosition(
            pane,
            L.DomUtil.getPosition(mapPane) || L.point(0, 0),
         );
      }

      syncPanePosition();
      map.on(SYNC_EVENTS, syncPanePosition);

      return () => {
         map.off(SYNC_EVENTS, syncPanePosition);
      };
   }, [map, container]);

   return null;
}

TooltipEscapePane.propTypes = {
   container: PropTypes.instanceOf(Element),
};
