import { useCallback, useEffect, useRef, useState } from 'react';

import {
   buildLiveGeoPoint,
   hasGeoTrackMovement,
   mergeGeoPointsById,
   normalizeGeoPoints,
} from '../../../../../utils/geologic';
import {
   normalizePolylinePoints,
   openLeadGeoTrackingConnection,
} from '../../../../../utils/geoTrackingV2';
import {
   isLeadTrackingActive,
   isWaitingForDriverApplicable,
} from '../../../model/lead.helpers';
import {
   GEO_TRACKING_STATE_LOADING,
   GEO_TRACKING_STATE_MISSING,
   GEO_TRACKING_STATE_NO_MOVEMENT,
   GEO_TRACKING_STATE_TRACKED,
   GEO_TRACKING_STATE_UNAVAILABLE,
} from '../../../model/geo-tracking.helpers';

export function useLeadDetailsGeoTracking(leadId, leadStatus) {
   const [geoPoints, setGeoPoints] = useState([]);
   const [geoCurrentPoint, setGeoCurrentPoint] = useState(null);
   const [isGeoRouteEmpty, setIsGeoRouteEmpty] = useState(false);
   const [geoTrackingState, setGeoTrackingState] = useState(
      GEO_TRACKING_STATE_LOADING,
   );

   const geoConnectionRef = useRef(null);

   const closeGeoConnection = useCallback(() => {
      geoConnectionRef.current?.close();
      geoConnectionRef.current = null;
   }, []);

   const resetGeoTracking = useCallback(() => {
      closeGeoConnection();
      setGeoPoints([]);
      setGeoCurrentPoint(null);
      setIsGeoRouteEmpty(false);
      setGeoTrackingState(GEO_TRACKING_STATE_LOADING);
   }, [closeGeoConnection]);

   useEffect(() => {
      resetGeoTracking();

      if (!leadId) {
         return;
      }

      const connection = openLeadGeoTrackingConnection({
         leadId,
         type: 'read',
         liveUpdates: isLeadTrackingActive(leadStatus),

         onRoute: (routeData) => {
            const initialPoints = normalizePolylinePoints(routeData?.polyline);

            if (!hasGeoTrackMovement(initialPoints)) {
               const isGeoRouteMissing = !initialPoints.length;

               setIsGeoRouteEmpty(isGeoRouteMissing);
               setGeoTrackingState(
                  isGeoRouteMissing
                     ? GEO_TRACKING_STATE_MISSING
                     : GEO_TRACKING_STATE_NO_MOVEMENT,
               );
               setGeoPoints(initialPoints);
               setGeoCurrentPoint(initialPoints.at(-1) ?? null);

               return;
            }

            setIsGeoRouteEmpty(false);
            setGeoTrackingState(GEO_TRACKING_STATE_TRACKED);
            setGeoPoints(initialPoints);
            setGeoCurrentPoint(initialPoints.at(-1) ?? null);
         },

         onCoordinate: (coords, eventData) => {
            const [nextPoint] = normalizeGeoPoints([
               buildLiveGeoPoint(coords, eventData),
            ]);

            if (!nextPoint) {
               return;
            }

            setIsGeoRouteEmpty(false);

            setGeoPoints((prevPoints) => {
               const nextPoints = mergeGeoPointsById(prevPoints, [nextPoint]);

               setGeoCurrentPoint(nextPoints.at(-1) ?? null);
               setGeoTrackingState(
                  hasGeoTrackMovement(nextPoints)
                     ? GEO_TRACKING_STATE_TRACKED
                     : GEO_TRACKING_STATE_NO_MOVEMENT,
               );

               return nextPoints;
            });
         },

         // Lead created before the geows-v2 migration has no geo session —
         // just show the static route, same as today.
         onNoSession: () => {
            console.info(`Lead ${leadId} has no geo session — live tracking unavailable.`);

            setGeoTrackingState(GEO_TRACKING_STATE_MISSING);
         },

         onError: (error) => {
            console.error('Lead GeoWS v2 error:', error);

            setGeoTrackingState(GEO_TRACKING_STATE_UNAVAILABLE);
         },
      });

      geoConnectionRef.current = connection;

      return () => {
         connection.close();

         if (geoConnectionRef.current === connection) {
            geoConnectionRef.current = null;
         }
      };
   }, [leadId, leadStatus, resetGeoTracking]);

   return {
      geoPoints,
      geoCurrentPoint,
      geoTrackingState,
      isWaitingForDriver:
         isGeoRouteEmpty && isWaitingForDriverApplicable(leadStatus),
      resetGeoTracking,
   };
}
