import { useCallback, useEffect, useRef, useState } from 'react';
// React: useCallback, useEffect, useRef, useState — локальное состояние, эффекты и
//    мемоизация компонента

import {
   buildLiveGeoPoint,
   hasGeoTrackMovement,
   mergeGeoPointsById,
   normalizeGeoPoints,
} from '../../../../../utils/geologic';
// buildLiveGeoPoint, hasGeoTrackMovement, mergeGeoPointsById, normalizeGeoPoints — из
//    geologic
import {
   normalizePolylinePoints,
   openGeoTrackingConnection,
} from '../../../../../utils/geoTrackingV2';
// normalizePolylinePoints, openGeoTrackingConnection — из geoTrackingV2
import { isWaitingForDriverApplicable } from '../../../model/lead.helpers';
// isWaitingForDriverApplicable — из lead.helpers
import {
   GEO_TRACKING_STATE_LOADING,
   GEO_TRACKING_STATE_MISSING,
   GEO_TRACKING_STATE_NO_MOVEMENT,
   GEO_TRACKING_STATE_TRACKED,
   GEO_TRACKING_STATE_UNAVAILABLE,
} from '../../../model/geo-tracking.helpers';
// GEO_TRACKING_STATE_LOADING, GEO_TRACKING_STATE_MISSING, GEO_TRACKING_STATE_NO_MOVEMENT,
//    GEO_TRACKING_STATE_TRACKED, GEO_TRACKING_STATE_UNAVAILABLE — из geo-tracking.helpers

// Public/unauthenticated counterpart of useLeadDetailsGeoTracking.js — same
// shape/return value, but driven by the shared-lead response's
// `tracking: { type, token, url }` field (only present under lead.raw, since
// mapLeadFromApi doesn't map it — same situation as the `routes` field).
//
// geows-v2 contract for this flow (customer, read-only):
//  1. type is always "read" here — the public link never gets an add-token.
//  2. GET tracking.url with tracking.token draws the initial polyline and
//     returns websocket.channel/auth_endpoint for live updates.
//  3. Live updates are an Echo/Reverb subscription, not a raw WebSocket.
//  4. Every incoming data.coords is appended to the tracked line.
/**
 * @param {object|null|undefined} lead
 * @returns {{ geoPoints: number[][], geoCurrentPoint: number[]|null, geoTrackingState: string, isWaitingForDriver: boolean, resetGeoTracking: () => void }}
 */
export function useSharedLeadGeoTracking(lead) {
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

   const leadId = lead?.id;
   const tracking = lead?.raw?.tracking;
   const trackingToken = tracking?.token;
   const trackingUrl = tracking?.url;
   const trackingType = tracking?.type;

   useEffect(() => {
      resetGeoTracking();

      if (!leadId) {
         return;
      }

      // No tracking field on this lead yet (e.g. driver not assigned/no
      // active trip) — show the static route and flag the missing track.
      if (!trackingToken || !trackingUrl) {
         setGeoTrackingState(GEO_TRACKING_STATE_MISSING);

         return;
      }

      if (trackingType && trackingType !== 'read') {
         console.warn(
            `Shared lead GeoWS v2: expected a read-token, got type "${trackingType}" — skipping live tracking.`,
         );

         setGeoTrackingState(GEO_TRACKING_STATE_UNAVAILABLE);

         return;
      }

      const connection = openGeoTrackingConnection({
         url: trackingUrl,
         token: trackingToken,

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

         onError: (error) => {
            console.error('Shared lead GeoWS v2 error:', error);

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
   }, [leadId, trackingToken, trackingUrl, trackingType, resetGeoTracking]);

   return {
      geoPoints,
      geoCurrentPoint,
      geoTrackingState,
      isWaitingForDriver:
         isGeoRouteEmpty && isWaitingForDriverApplicable(lead?.status),
      resetGeoTracking,
   };
}
