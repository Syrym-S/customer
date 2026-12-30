import { useLayoutEffect } from 'react';
// React: useLayoutEffect — локальное состояние, эффекты и мемоизация компонента
import { useMap } from 'react-leaflet';
// react-leaflet: useMap — карта и слои на ней
import { ROUTE_CASING_PANE_NAME } from '../model/customer-map.constants';
// ROUTE_CASING_PANE_NAME — из customer-map.constants

/**
 * Компонент слоя маршрута.
 * @returns {JSX.Element}
 */
export function RouteCasingPane() {
   const map = useMap();

   useLayoutEffect(() => {
      if (map.getPane(ROUTE_CASING_PANE_NAME)) {
         return;
      }

      const pane = map.createPane(ROUTE_CASING_PANE_NAME);

      pane.style.zIndex = 390;
      pane.style.pointerEvents = 'none';
   }, [map]);

   return null;
}
