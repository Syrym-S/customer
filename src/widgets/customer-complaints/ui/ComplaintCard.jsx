import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Stack, Typography } from '@mui/material';
// MUI: Box, Stack, Typography — готовые элементы вёрстки

import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import { formatDate } from '../../customer-factorings/model/factorings.helpers';
// formatDate — из factorings.helpers
import {
   getComplaintStatusColor,
   getComplaintStatusLabel,
   getComplaintTargetLabel,
   getComplaintTargetTypeLabel,
} from '../model/complaints.helpers';
// getComplaintStatusColor, getComplaintStatusLabel, getComplaintTargetLabel,
//    getComplaintTargetTypeLabel — из complaints.helpers

/**
 * Вспомогательная функция: truncate.
 *
 * @param {string} text
 * @param {number} [maxLength]
 * @returns {*}
 */
function truncate(text, maxLength = 140) {
   if (!text || text.length <= maxLength) {
      return text || '';
   }

   return `${text.slice(0, maxLength).trimEnd()}…`;
}

/**
 * Карточка претензии.
 *
 * @param {object} props
 * @param {object} props.complaint
 * @param {Function} props.onOpen
 * @returns {JSX.Element}
 */
export function ComplaintCard({ complaint, onOpen }) {
   const targetLabel = getComplaintTargetLabel(complaint.target);
   const targetTypeLabel = getComplaintTargetTypeLabel(complaint.target);

   return (
      <Box
         onClick={() => onOpen(complaint)}
         role="button"
         tabIndex={0}
         sx={{
            p: { xs: 2, sm: 2.5 },
            border: '2px solid',
            borderColor: 'divider',
            borderRadius: 4,
            backgroundColor: 'background.paper',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            transition: '0.2s ease',
            cursor: 'pointer',
            '&:hover': {
               borderColor: 'primary.light',
               boxShadow: '0 8px 24px rgba(33, 150, 243, 0.12)',
            },
         }}
      >
         <Stack spacing={1.25}>
            <Stack
               direction="row"
               justifyContent="space-between"
               alignItems="flex-start"
               spacing={2}
            >
               <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                  {truncate(complaint.request)}
               </Typography>

               <StatusDot
                  label={getComplaintStatusLabel(complaint)}
                  color={getComplaintStatusColor(complaint)}
                  sx={{ flexShrink: 0 }}
               />
            </Stack>

            {targetLabel && (
               <Typography fontSize={13} color="text.secondary">
                  {targetTypeLabel}: {targetLabel}
               </Typography>
            )}

            <Typography fontSize={12} color="text.secondary">
               {formatDate(complaint.created_at)}
            </Typography>
         </Stack>
      </Box>
   );
}

ComplaintCard.propTypes = {
   complaint: PropTypes.shape({
      id: PropTypes.string.isRequired,
      request: PropTypes.string,
      created_at: PropTypes.string,
      final_status: PropTypes.oneOf(['completed', 'rejected', null]),
      response: PropTypes.string,
      target: PropTypes.object,
   }).isRequired,
   onOpen: PropTypes.func.isRequired,
};
