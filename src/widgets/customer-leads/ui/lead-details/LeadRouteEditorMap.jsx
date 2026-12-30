import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки
import { buildRouteEditorMapState } from '../../model/lead-route-editor.helpers';
// buildRouteEditorMapState — из lead-route-editor.helpers
import { CustomerMapView } from '../../../customer-map/ui/CustomerMapView';
// CustomerMapView — дочерний компонент
import { useCustomerMap } from '../../../customer-map/model/useCustomerMap';
// useCustomerMap — хук с логикой этого экрана

/**
 * Карта маршрута заказа.
 *
 * @param {object} props
 * @param {object} [props.routeMarkers]
 * @param {object} [props.routePoints]
 * @param {object} [props.onMapClick]
 * @param {object} [props.onMarkerDragEnd]
 * @returns {JSX.Element}
 */
export function LeadRouteEditorMap({
   routeMarkers,
   routePoints,
   onMapClick,
   onMarkerDragEnd,
}) {
   const map = useCustomerMap();

   const { fitBoundsPoints, fitBoundsKey, center, zoom } =
      buildRouteEditorMapState({
         routeMarkers,
         map,
      });

   return (
      <Box
         sx={{
            height: {
               xs: 220,
               sm: 280,
            },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            mb: 2,
         }}
      >
         <CustomerMapView
            center={center}
            zoom={zoom}
            markers={routeMarkers}
            routePoints={routePoints}
            fitBoundsKey={fitBoundsKey}
            fitBoundsPoints={fitBoundsPoints}
            borderRadius={3}
            handleMarkerClick={map.handleMarkerClick}
            onMapClick={onMapClick}
            onMarkerDragEnd={onMarkerDragEnd}
         />
      </Box>
   );
}
