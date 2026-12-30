import {
   DialogContent,
   DialogTitle,
   Stack,
   Typography,
} from '@mui/material';
// MUI: DialogContent, DialogTitle, Stack, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useNavigate, useParams } from 'react-router-dom';
// react-router-dom: useNavigate, useParams — навигация и параметры маршрута

import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import { useComplaintsContext } from '../model/useComplaintsContext';
// useComplaintsContext — хук с логикой этого экрана
import {
   getComplaintStatusColor,
   getComplaintStatusLabel,
} from '../model/complaints.helpers';
// getComplaintStatusColor, getComplaintStatusLabel — из complaints.helpers
import { ComplaintRequestSection } from './complaints-details/sections/ComplaintRequestSection';
// ComplaintRequestSection — дочерний компонент
import { ComplaintTargetSection } from './complaints-details/sections/ComplaintTargetSection';
// ComplaintTargetSection — дочерний компонент
import { ComplaintResponseSection } from './complaints-details/sections/ComplaintResponseSection';
// ComplaintResponseSection — дочерний компонент
import { ComplaintFilesSection } from './complaints-details/sections/ComplaintFilesSection';
// ComplaintFilesSection — дочерний компонент
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
// useRetainedWhileClosing — хук с логикой этого экрана

/**
 * Модальное окно подробностей претензии.
 * @returns {JSX.Element}
 */
export function ComplaintDetailsModal() {
   const { t } = useTranslation();

   const navigate = useNavigate();
   const { complaintId } = useParams();
   const { openComplaint: liveComplaint, setOpenComplaint } =
      useComplaintsContext();

   const isDialogOpen = Boolean(liveComplaint);
   const openComplaint = useRetainedWhileClosing(liveComplaint);

   function handleClose() {
      setOpenComplaint(null);

      if (complaintId) {
         navigate('/customer/complaints', { replace: true });
      }
   }

   if (!openComplaint) {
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
                  maxHeight: {
                     xs: 'calc(100% - 16px)',
                     sm: 'calc(100% - 64px)',
                  },
               },
            },
         }}
      >
         <DialogCloseButton onClick={handleClose} />

         <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
               <Typography
                  sx={{
                     fontSize: { xs: '18px', sm: '20px' },
                     fontWeight: 600,
                     lineHeight: 1.3,
                  }}
               >
                  {t("complaints.titleSingular")}
               </Typography>

               <StatusDot
                  label={getComplaintStatusLabel(openComplaint)}
                  color={getComplaintStatusColor(openComplaint)}
               />
            </Stack>
         </DialogTitle>

         <DialogContent sx={{ px: 3 }}>
            <Stack spacing={2.5}>
               <ComplaintRequestSection request={openComplaint.request} />
               <ComplaintTargetSection target={openComplaint.target} />
               <ComplaintResponseSection complaint={openComplaint} />
               <ComplaintFilesSection
                  complaintId={openComplaint.id}
                  files={openComplaint.files}
               />
            </Stack>
         </DialogContent>
      </AppDialog>
   );
}
