import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
   Button,
   Dialog,
   DialogActions,
   DialogContent,
   DialogContentText,
   DialogTitle,
} from '@mui/material';

import { useAppVersionCheck } from '../model/useAppVersionCheck';
import { openStoreLink } from '../model/open-store-link';
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';

export function AppUpdateModal() {
   const { t } = useTranslation();

   const { updateInfo } = useAppVersionCheck();
   const [isDismissed, setIsDismissed] = useState(false);

   const isDialogOpen = Boolean(updateInfo) && !isDismissed;
   const currentUpdateInfo = useRetainedWhileClosing(
      isDialogOpen ? updateInfo : null,
   );

   if (!currentUpdateInfo) {
      return null;
   }

   const isForced = currentUpdateInfo.isForced;

   async function handleUpdate() {
      await openStoreLink(currentUpdateInfo.updateUrl);
   }

   return (
      <Dialog
         open={isDialogOpen}
         onClose={isForced ? undefined : () => setIsDismissed(true)}
         disableEscapeKeyDown={isForced}
      >
         <DialogTitle>
            {currentUpdateInfo.shortDescription || t('appUpdate.title')}
         </DialogTitle>

         <DialogContent>
            <DialogContentText sx={{ whiteSpace: 'pre-line' }}>
               {currentUpdateInfo.description ||
                  t('appUpdate.available', {
                     version: currentUpdateInfo.latestVersion,
                  })}
               {isForced && t('appUpdate.mandatory')}
            </DialogContentText>
         </DialogContent>

         <DialogActions>
            {!isForced && (
               <Button onClick={() => setIsDismissed(true)}>
                  {t('common.actions.later')}
               </Button>
            )}

            <Button variant="contained" onClick={handleUpdate}>
               {t('common.actions.update')}
            </Button>
         </DialogActions>
      </Dialog>
   );
}
