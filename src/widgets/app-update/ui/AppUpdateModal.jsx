import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Button,
   Dialog,
   DialogActions,
   DialogContent,
   DialogContentText,
   DialogTitle,
} from '@mui/material';
// MUI: Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle —
//    готовые элементы вёрстки

import { useAppVersionCheck } from '../model/useAppVersionCheck';
// useAppVersionCheck — хук с логикой этого экрана
import { openStoreLink } from '../model/open-store-link';
// openStoreLink — из open-store-link
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
// useRetainedWhileClosing — хук с логикой этого экрана

/**
 * Модальное окно приложения.
 * @returns {JSX.Element}
 */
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
