import {
   Alert,
   DialogContent,
   DialogTitle,
   Typography,
} from '@mui/material';
import { useTranslation } from "react-i18next";

import { useNavigate, useParams } from 'react-router-dom';

import { useLeadsContext } from '../model/useLeadsContext';
import { useCustomerMap } from '../../customer-map/model/useCustomerMap';
import { useLeadPublish } from '../model/useLeadPublish';

import { LeadDetailsMap } from './lead-details/LeadDetailsMap';
import { DetailsSkeleton } from '../../../shared/ui/skeletons/DetailsSkeleton';
import { LeadDetailsEditActions } from './lead-details/LeadDetailsEditActions';
import { LeadDetailsContent } from './lead-details/LeadDetailsContent';
import { LeadDetailsActions } from './lead-details/LeadDetailsActions';
import { LeadDetailsHeader } from './lead-details/LeadDetailsHeader';

import { useLeadDetailsData } from './lead-details/hooks/useLeadDetailsData';
import { useLeadDetailsRoute } from './lead-details/hooks/useLeadDetailsRoute';
import { useLeadDetailsDocuments } from './lead-details/hooks/useLeadDetailsDocuments';
import { useLeadDetailsGeoTracking } from './lead-details/hooks/useLeadDetailsGeoTracking';
import { useLeadDetailsMutations } from './lead-details/hooks/useLeadDetailsMutations';
import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
import { AppDialog } from '../../../shared/ui/AppDialog';
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';

export function LeadDetailsModal() {
   const { t } = useTranslation();

   const navigate = useNavigate();
   const { leadId } = useParams();

   const map = useCustomerMap();
   const { openLead, setOpenLead, reloadLeads } = useLeadsContext();
   const { publishDraft, isPublishing } = useLeadPublish();

   const {
      leadDetails,
      setLeadDetails,
      isLeadDetailsLoading,
      leadDetailsError,
      resetLeadDetails,
   } = useLeadDetailsData(openLead);

   const liveLead = leadDetails ?? openLead;

   const isDialogOpen = Boolean(openLead) && Boolean(liveLead);
   const currentLead = useRetainedWhileClosing(liveLead);

   const { route, routePoints, isRouteLoading, resetRoute } =
      useLeadDetailsRoute(leadDetails);

   const {
      geoPoints,
      geoCurrentPoint,
      geoTrackingState,
      isWaitingForDriver,
      resetGeoTracking,
   } = useLeadDetailsGeoTracking(openLead?.id, currentLead?.status);

   const {
      documents,
      isDocumentUploading,
      documentUploadError,
      deletingDocumentIds,
      handleAddDocument,
      handleDeleteDocument,
      resetDocuments,
   } = useLeadDetailsDocuments(currentLead?.id);

   const {
      isEditing,
      isSavingEdit,
      saveEditError,
      editForm,
      deletingCargoIndex,
      deleteCargoError,
      handleEditChange,
      handleStartEdit,
      handleCancelEdit,
      handleSaveEdit,
      handleDeleteCargo,
      resetMutations,
      routeControl,
      routeErrors,
      triggerRoute,
      handleRouteFieldChange,
   } = useLeadDetailsMutations({
      currentLead,
      setOpenLead,
      setLeadDetails,
      reloadLeads,
   });

   const isRoutePlaceholder = Boolean(openLead?.isRoutePlaceholder);

   const shouldShowRouteLeadLoader =
      isRoutePlaceholder && !leadDetails && isLeadDetailsLoading;

   const shouldRenderLeadDetails = !isRoutePlaceholder || Boolean(leadDetails);

   const hasRoute = routePoints.length >= 2;

   const isLeadMapLoading =
      Boolean(currentLead?.id) &&
      !hasRoute &&
      (isLeadDetailsLoading || isRouteLoading || !leadDetails);

   function handleClose() {
      setOpenLead(null);

      resetLeadDetails();
      resetRoute();
      resetGeoTracking();
      resetDocuments();
      resetMutations();

      if (leadId) {
         navigate('/customer', { replace: true });
      }
   }

   async function handlePublishDraft() {
      const published = await publishDraft(currentLead?.id);

      if (published) {
         handleClose();
      }
   }

   if (!currentLead) {
      return null;
   }

   return (
      <AppDialog
         open={isDialogOpen}
         onClose={handleClose}
         fullWidth
         maxWidth="md"
         slotProps={{
            paper: {
               sx: {
                  borderRadius: 4,
                  position: 'relative',
                  m: { xs: 1, sm: 4 },
                  width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                  maxHeight: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
               },
            },
         }}
      >
         <DialogCloseButton onClick={handleClose} />

         {shouldRenderLeadDetails ? (
            <LeadDetailsHeader
               lead={currentLead}
               isWaitingForDriver={isWaitingForDriver}
            />
         ) : (
            <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
               <Typography
                  sx={{
                     fontSize: {
                        xs: '18px',
                        sm: '20px',
                     },
                     fontWeight: 600,
                     lineHeight: 1.3,
                  }}
               >
                  {t("leads.details.number", { num: openLead?.id })}
               </Typography>

               <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
               >
                  {t("leads.details.loading")}
               </Typography>
            </DialogTitle>
         )}

         <DialogContent sx={{ px: 3 }}>
            {/* Вместо спиннера на пустом диалоге показываем форму секций,
                которые сейчас появятся. */}
            {shouldShowRouteLeadLoader && <DetailsSkeleton sections={4} />}

            {!shouldShowRouteLeadLoader && isLeadDetailsLoading && (
               <Typography color="text.secondary" sx={{ mb: 2 }}>
                  {t("leads.details.loading")}
               </Typography>
            )}

            {leadDetailsError && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  {leadDetailsError}
               </Alert>
            )}

            {currentLead?.status === 'emergency_situation' && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                     {t("leads.trip.emergency")}
                  </Typography>

                  {currentLead?.emergency_situation_comment && (
                     <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {t("leads.details.driverComment", { comment: currentLead.emergency_situation_comment })}
                     </Typography>
                  )}
               </Alert>
            )}

            {currentLead?.status === 'finished_emergency_situation' && (
               <Alert severity="warning" sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                     {t("leads.trip.finishedEmergency")}
                  </Typography>

                  {currentLead?.emergency_situation_comment && (
                     <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {t("leads.details.driverComment", { comment: currentLead.emergency_situation_comment })}
                     </Typography>
                  )}
               </Alert>
            )}

            {currentLead?.status === 'finished' && (
               <Alert severity="success" sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                     {t("leads.trip.avrSignedFinished")}
                  </Typography>
               </Alert>
            )}

            {saveEditError && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  {saveEditError}
               </Alert>
            )}

            {deleteCargoError && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  {deleteCargoError}
               </Alert>
            )}

            {shouldRenderLeadDetails && (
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

                  <LeadDetailsEditActions
                     lead={currentLead}
                     leadId={currentLead?.id}
                     isEditing={isEditing}
                     onStartEdit={handleStartEdit}
                     onCancelEdit={handleCancelEdit}
                     onClose={handleClose}
                     onPublishDraft={handlePublishDraft}
                     isPublishing={isPublishing}
                  />

                  <LeadDetailsContent
                     lead={currentLead}
                     isEditing={isEditing}
                     editForm={editForm}
                     onEditChange={handleEditChange}
                     routeControl={routeControl}
                     routeErrors={routeErrors}
                     onTriggerRouteValidation={triggerRoute}
                     onRouteFieldChange={handleRouteFieldChange}
                     documents={documents}
                     onAddDocument={handleAddDocument}
                     onDeleteDocument={handleDeleteDocument}
                     isDocumentUploading={isDocumentUploading}
                     documentUploadError={documentUploadError}
                     deletingDocumentIds={deletingDocumentIds}
                     onDeleteCargo={handleDeleteCargo}
                     deletingCargoIndex={deletingCargoIndex}
                  />
               </>
            )}
         </DialogContent>

         <LeadDetailsActions
            isEditing={isEditing}
            isSaving={isSavingEdit}
            onSave={handleSaveEdit}
         />
      </AppDialog>
   );
}
