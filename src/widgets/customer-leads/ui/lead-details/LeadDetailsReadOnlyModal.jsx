import { useMemo } from 'react';
// React: useMemo — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Alert, DialogContent } from '@mui/material';
// MUI: Alert, DialogContent — готовые элементы вёрстки

import { DialogCloseButton } from '../../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import { DetailsSkeleton } from '../../../../shared/ui/skeletons/DetailsSkeleton';
// DetailsSkeleton — дочерний компонент
import { useCustomerMap } from '../../../customer-map/model/useCustomerMap';
// useCustomerMap — хук с логикой этого экрана
import { createLeadEditForm } from '../../model/lead-edit-form.helpers';
// createLeadEditForm — из lead-edit-form.helpers
import { LeadDetailsHeader } from './LeadDetailsHeader';
// LeadDetailsHeader — дочерний компонент
import { LeadDetailsMap } from './LeadDetailsMap';
// LeadDetailsMap — дочерний компонент
import { LeadDetailsContent } from './LeadDetailsContent';
// LeadDetailsContent — дочерний компонент
import { useLeadDetailsData } from './hooks/useLeadDetailsData';
// useLeadDetailsData — хук с логикой этого экрана
import { useLeadDetailsRoute } from './hooks/useLeadDetailsRoute';
// useLeadDetailsRoute — хук с логикой этого экрана
import { useLeadDetailsGeoTracking } from './hooks/useLeadDetailsGeoTracking';
// useLeadDetailsGeoTracking — хук с логикой этого экрана
import { useLeadDetailsDocuments } from './hooks/useLeadDetailsDocuments';
// useLeadDetailsDocuments — хук с логикой этого экрана
import { AppDialog } from '../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Модальное окно подробностей заказа.
 *
 * @param {object} props
 * @param {boolean} [props.open]
 * @param {object} [props.lead]
 * @param {Function} props.onClose
 * @returns {JSX.Element}
 */
export function LeadDetailsReadOnlyModal({ open, lead, onClose }) {
   const map = useCustomerMap();

   const { leadDetails, isLeadDetailsLoading, leadDetailsError } =
      useLeadDetailsData(lead);

   const currentLead = leadDetails ?? lead;

   const readOnlyEditForm = useMemo(() => createLeadEditForm(null), []);

   const { route, routePoints, isRouteLoading } = useLeadDetailsRoute(leadDetails);

   const { geoPoints, geoCurrentPoint, geoTrackingState, isWaitingForDriver } =
      useLeadDetailsGeoTracking(lead?.id, currentLead?.status);

   const {
      documents,
      isDocumentUploading,
      documentUploadError,
      deletingDocumentIds,
      handleAddDocument,
      handleDeleteDocument,
   } = useLeadDetailsDocuments(currentLead?.id);

   if (!currentLead) {
      return null;
   }

   const hasRoute = routePoints.length >= 2;

   const isLeadMapLoading =
      Boolean(currentLead?.id) &&
      !hasRoute &&
      (isLeadDetailsLoading || isRouteLoading || !leadDetails);

   const isInitialLoading = isLeadDetailsLoading && !leadDetails;

   return (
      <AppDialog
         open={open}
         onClose={onClose}
         fullWidth
         maxWidth="md"
         slotProps={{
            paper: {
               sx: {
                  borderRadius: 4,
                  position: 'relative',
               },
            },
         }}
      >
         <DialogCloseButton onClick={onClose} />

         <LeadDetailsHeader
            lead={currentLead}
            isWaitingForDriver={isWaitingForDriver}
         />

         <DialogContent sx={{ px: 3 }}>
            {leadDetailsError && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  {leadDetailsError}
               </Alert>
            )}

            {isInitialLoading ? (
               <DetailsSkeleton sections={4} />
            ) : (
               <>
                  <LeadDetailsMap
                     map={map}
                     lead={currentLead}
                     route={route}
                     routePoints={routePoints}
                     geoPoints={geoPoints}
                     geoCurrentPoint={geoCurrentPoint}
                     geoTrackingState={geoTrackingState}
                     showGeoTrackingNotice
                     isRouteLoading={isLeadMapLoading}
                  />

                  <LeadDetailsContent
                     lead={currentLead}
                     isEditing={false}
                     editForm={readOnlyEditForm}
                     onEditChange={() => {}}
                     documents={documents}
                     onAddDocument={handleAddDocument}
                     onDeleteDocument={handleDeleteDocument}
                     isDocumentUploading={isDocumentUploading}
                     documentUploadError={documentUploadError}
                     deletingDocumentIds={deletingDocumentIds}
                  />
               </>
            )}
         </DialogContent>
      </AppDialog>
   );
}

LeadDetailsReadOnlyModal.propTypes = {
   open: PropTypes.bool,
   lead: PropTypes.object,
   onClose: PropTypes.func.isRequired,
};
