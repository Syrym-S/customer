import { Box, Stack } from '@mui/material';
// MUI: Box, Stack — готовые элементы вёрстки
import {
   tenderPropType,
   tenderEditFormPropType,
} from '../../model/tenders.prop-types';
// tenderPropType, tenderEditFormPropType — из tenders.prop-types
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import { TenderInfoSection } from './sections/TenderInfoSection';
// TenderInfoSection — дочерний компонент
import { TenderParticipantsSection } from './sections/TenderParticipantsSection';
// TenderParticipantsSection — дочерний компонент
import { TenderBetsSection } from './sections/TenderBetsSection';
// TenderBetsSection — дочерний компонент
import { TenderTransportSection } from './sections/TenderTransportSection';
// TenderTransportSection — дочерний компонент
import { TenderDocumentsSection } from './sections/TenderDocumentsSection';
// TenderDocumentsSection — дочерний компонент

/**
 * Компонент подробностей тендера.
 *
 * @param {object} props
 * @param {object} props.tender
 * @param {boolean} [props.isActionLoading=false]
 * @param {boolean} [props.isParticipantsLoading=false]
 * @param {boolean} [props.isEditing=false]
 * @param {object} [props.editForm]
 * @param {Function} [props.onEditChange]
 * @param {Function} [props.onAcceptWinner]
 * @param {Function} [props.onDeleteParticipant]
 * @param {Function} [props.onAddParticipants]
 * @returns {JSX.Element}
 */
export function TenderDetailsContent({
   tender,
   isActionLoading = false,
   isParticipantsLoading = false,
   isEditing = false,
   editForm,
   onEditChange,
   onAcceptWinner,
   onDeleteParticipant,
   onAddParticipants,
}) {
   const documents = tender.lead?.documents || tender.lead?.files || [];

   return (
      <Stack spacing={2}>
         <TenderTransportSection tender={tender} />

         <TenderInfoSection
            tender={tender}
            isEditing={isEditing}
            editForm={editForm}
            onEditChange={onEditChange}
         />

         <TenderDocumentsSection documents={documents} />

         <Box
            sx={{
               display: 'grid',
               gridTemplateColumns: {
                  xs: '1fr',
                  md: '1fr 1fr',
               },
               gap: 2,
               alignItems: 'start',
            }}
         >
            <TenderParticipantsSection
               participants={tender.participants || []}
               maxParticipants={tender.max_participants}
               tenderStatus={tender.status}
               isActionLoading={isActionLoading}
               isLoading={isParticipantsLoading}
               onDeleteParticipant={onDeleteParticipant}
               onAddParticipants={onAddParticipants}
            />

            <TenderBetsSection
               bets={tender.bets || []}
               onAcceptWinner={onAcceptWinner}
               isActionLoading={isActionLoading}
               tenderStatus={tender.status}
            />
         </Box>
      </Stack>
   );
}

TenderDetailsContent.propTypes = {
   tender: tenderPropType.isRequired,
   isActionLoading: PropTypes.bool,
   isParticipantsLoading: PropTypes.bool,
   isEditing: PropTypes.bool,
   editForm: tenderEditFormPropType,
   onEditChange: PropTypes.func,
   onAcceptWinner: PropTypes.func,
   onDeleteParticipant: PropTypes.func,
   onAddParticipants: PropTypes.func,
};
