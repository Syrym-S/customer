import { Alert, Box, CircularProgress, Typography } from '@mui/material';
// MUI: Alert, Box, CircularProgress, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { CustomerMapView } from './CustomerMapView';
// CustomerMapView — дочерний компонент
import { useCustomerMap } from '../model/useCustomerMap';
// useCustomerMap — хук с логикой этого экрана
import { useLeadsContext } from '../../customer-leads/model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import { useCustomerPageMapRoutes } from '../model/useCustomerPageMapRoutes';
// useCustomerPageMapRoutes — хук с логикой этого экрана

/**
 * Карта заказчика.
 * @returns {JSX.Element}
 */
export function CustomerMap() {
   const { t } = useTranslation();

   const map = useCustomerMap();
   const { leads, isLoading, setOpenLead } = useLeadsContext();

   const { routes, geoRoutes, isMapRoutesLoading, mapRoutesError } =
      useCustomerPageMapRoutes(leads);

   const routeBoundsKey = routes
      .map((route) => route.id)
      .filter(Boolean)
      .sort()
      .join('|');

   const geoRouteBoundsKey = geoRoutes
      .map((route) => route.id)
      .filter(Boolean)
      .sort()
      .join('|');

   const leadsBoundsKey = leads
      .map((lead) => lead.id)
      .filter(Boolean)
      .sort()
      .join('|');

   const fitBoundsKey = routeBoundsKey || geoRouteBoundsKey || leadsBoundsKey;

   const isMapLoading = isLoading || isMapRoutesLoading;

   function handleLeadRouteClick(lead) {
      if (!lead) {
         return;
      }

      setOpenLead(lead);
   }

   return (
      <Box>
         {mapRoutesError && (
            <Alert severity='warning' sx={{ mb: 2 }}>
               {mapRoutesError}
            </Alert>
         )}
         <Box
            sx={{
               position: 'relative',
               height: {
                  xs: 320,
                  md: 420,
               },
               minHeight: 320,
               border: '1px solid',
               borderColor: 'divider',
               borderRadius: 3,
               backgroundColor: 'background.paper',
            }}
         >
            {isMapLoading && (
               <Box
                  sx={{
                     position: 'absolute',
                     inset: 0,
                     zIndex: 1000,
                     display: 'flex',
                     flexDirection: 'column',
                     alignItems: 'center',
                     justifyContent: 'center',
                     gap: 1.5,
                     backgroundColor: 'rgba(255, 255, 255, 0.72)',
                     backdropFilter: 'blur(1px)',
                     pointerEvents: 'auto',
                  }}
               >
                  <CircularProgress size={28} />

                  <Typography
                     color='text.secondary'
                     sx={{
                        fontSize: 13,
                        fontWeight: 500,
                     }}
                  >
                     {t("common.loading.map")}
                  </Typography>
               </Box>
            )}

            <CustomerMapView
               center={map.center}
               zoom={map.zoom}
               markers={map.markers}
               routePoints={map.routePoints}
               routes={routes}
               geoRoutes={geoRoutes}
               fitBoundsKey={fitBoundsKey}
               borderRadius={3}
               handleMarkerClick={map.handleMarkerClick}
               onLeadClick={handleLeadRouteClick}
            />
         </Box>
      </Box>
   );
}
