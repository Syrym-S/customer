import { Stack } from '@mui/material';
// MUI: Stack — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import { LeadCargoSection } from './sections/LeadCargoSection';
// LeadCargoSection — дочерний компонент
import { LeadDriverSection } from './sections/LeadDriverSection';
// LeadDriverSection — дочерний компонент
import { LeadRouteSection } from './sections/LeadRouteSection';
// LeadRouteSection — дочерний компонент
import { LeadForwarderSection } from './sections/LeadForwarderSection';
// LeadForwarderSection — дочерний компонент
import { LeadDocumentsSection } from './sections/LeadDocumentsSection';
// LeadDocumentsSection — дочерний компонент
import { LeadTransportationSection } from './sections/LeadTransportationSection';
// LeadTransportationSection — дочерний компонент
import { AvrSection } from './sections/AvrSection';
// AvrSection — дочерний компонент
import { isFinishedLead, isSignAvrLead } from '../../model/lead.helpers';
// isFinishedLead, isSignAvrLead — из lead.helpers

/**
 * Компонент подробностей заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} props.isEditing
 * @param {object} props.editForm
 * @param {Function} props.onEditChange
 * @param {object} [props.routeControl]
 * @param {object} [props.routeErrors]
 * @param {Function} [props.onTriggerRouteValidation]
 * @param {Function} [props.onRouteFieldChange]
 * @param {object[]} [props.documents=[]]
 * @param {Function} props.onAddDocument
 * @param {Function} props.onDeleteDocument
 * @param {boolean} [props.isDocumentUploading=false]
 * @param {string} [props.documentUploadError='']
 * @param {Array<string|number>} [props.deletingDocumentIds=[]]
 * @param {object} [props.onDeleteCargo]
 * @param {object} [props.deletingCargoIndex=null]
 * @returns {JSX.Element}
 */
export function LeadDetailsContent({
   lead,
   isEditing,
   editForm,
   onEditChange,
   routeControl,
   routeErrors,
   onTriggerRouteValidation,
   onRouteFieldChange,
   documents = [],
   onAddDocument,
   onDeleteDocument,
   isDocumentUploading = false,
   documentUploadError = '',
   deletingDocumentIds = [],
   onDeleteCargo,
   deletingCargoIndex = null,
}) {
   return (
      <Stack spacing={2}>
         <LeadRouteSection
            lead={lead}
            isEditing={isEditing}
            editForm={editForm}
            routeControl={routeControl}
            routeErrors={routeErrors}
            onTriggerRouteValidation={onTriggerRouteValidation}
            onRouteFieldChange={onRouteFieldChange}
         />

         <LeadCargoSection
            lead={lead}
            isEditing={isEditing}
            editForm={editForm}
            onEditChange={onEditChange}
            onDeleteCargo={onDeleteCargo}
            deletingCargoIndex={deletingCargoIndex}
         />

         <LeadTransportationSection
            lead={lead}
            isEditing={isEditing}
            editForm={editForm}
            onEditChange={onEditChange}
         />

         <LeadForwarderSection
            lead={lead}
            isEditing={isEditing}
            editForm={editForm}
            onEditChange={onEditChange}
         />

         <LeadDriverSection lead={lead} />

         <LeadDocumentsSection
            lead={lead}
            documents={documents}
            onAddDocument={onAddDocument}
            onDeleteDocument={onDeleteDocument}
            isUploading={isDocumentUploading}
            uploadError={documentUploadError}
            deletingDocumentIds={deletingDocumentIds}
         />

         {(isSignAvrLead(lead) || isFinishedLead(lead)) && (
            <AvrSection lead={lead} />
         )}
      </Stack>
   );
}

LeadDetailsContent.propTypes = {
   lead: PropTypes.object.isRequired,
   isEditing: PropTypes.bool.isRequired,
   editForm: PropTypes.object.isRequired,
   onEditChange: PropTypes.func.isRequired,
   routeControl: PropTypes.object,
   routeErrors: PropTypes.object,
   onTriggerRouteValidation: PropTypes.func,
   onRouteFieldChange: PropTypes.func,

   documents: PropTypes.arrayOf(
      PropTypes.shape({
         id: PropTypes.string.isRequired,
         name: PropTypes.string,
         context: PropTypes.string,
         fileName: PropTypes.string,
         fileUrl: PropTypes.string,
         fileType: PropTypes.string,
         createdAt: PropTypes.string,
      }),
   ).isRequired,
   onAddDocument: PropTypes.func.isRequired,
   onDeleteDocument: PropTypes.func.isRequired,
   isDocumentUploading: PropTypes.bool,
   documentUploadError: PropTypes.string,
   deletingDocumentIds: PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
   ),
};
