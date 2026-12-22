import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
   Alert,
   Box,
   Button,
   DialogActions,
   DialogContent,
   DialogTitle,
   Divider,
   Stack,
   Typography,
} from '@mui/material';

import { AppDialog } from '../../../shared/ui/AppDialog';
import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
import { StatusDot } from '../../../shared/ui/StatusDot';
import { paletteKeyToColorPath } from '../../../shared/helpers/status-color.helpers';
import { ParticipantsColumn } from './partner-contract-details/ParticipantsColumn';
import { CreateParticipantsColumn } from './partner-contract-details/CreateParticipantsColumn';
import { ContractDocumentColumn } from './partner-contract-details/ContractDocumentColumn';
import { CreateDocumentColumn } from './partner-contract-details/CreateDocumentColumn';
import {
   PARTNER_CONTRACT_MAX_COUNTERPARTIES,
   formatDateTime,
   getPartnerContractStatusColor,
   getPartnerContractStatusLabel,
   getPartnerContractTitle,
   isPartnerContractActive,
} from '../model/partner-contracts.helpers';
import {
   getCounterpartyId,
   validatePartnerContractDraft,
   validatePartnerContractTitle,
} from '../model/partner-contract-draft.helpers';

export function PartnerContractModal({
   open,
   mode,
   contract,
   loading,
   error,
   pendingAction,
   actionError,
   submitting,
   submitError,
   onClose,
   onRespond,
   onResend,
   onLeave,
   onSubmit,
}) {
   const { t } = useTranslation();

   const isCreateMode = mode === 'create';

   const [title, setTitle] = useState('');
   const [titleError, setTitleError] = useState('');
   const [counterparties, setCounterparties] = useState([]);
   const [file, setFile] = useState(null);
   const [signWithEds, setSignWithEds] = useState(false);
   const [draftError, setDraftError] = useState('');

   useEffect(() => {
      if (!open || !isCreateMode) {
         return;
      }

      setTitle('');
      setTitleError('');
      setCounterparties([]);
      setFile(null);
      setSignWithEds(false);
      setDraftError('');
   }, [open, isCreateMode]);

   function handleTitleChange(nextTitle) {
      setTitle(nextTitle);
      setTitleError('');
      setDraftError('');
   }

   function handleSelectCounterparty(counterparty) {
      setCounterparties((prevCounterparties) => {
         if (prevCounterparties.length >= PARTNER_CONTRACT_MAX_COUNTERPARTIES) {
            return prevCounterparties;
         }

         return prevCounterparties.some(
            (item) => getCounterpartyId(item) === getCounterpartyId(counterparty),
         )
            ? prevCounterparties
            : [...prevCounterparties, counterparty];
      });

      setDraftError('');
   }

   function handleRemoveCounterparty(counterpartyId) {
      setCounterparties((prevCounterparties) =>
         prevCounterparties.filter((item) => getCounterpartyId(item) !== counterpartyId),
      );
   }

   async function handleSubmit() {
      const validationError = validatePartnerContractDraft({
         title,
         counterparties,
         file,
      });

      if (validationError) {
         setTitleError(validatePartnerContractTitle(title));
         setDraftError(validationError);
         return;
      }

      setTitleError('');
      setDraftError('');

      await onSubmit({
         title: title.trim(),
         file,
         participants: counterparties.map(getCounterpartyId),
         isSignable: signWithEds,
      });
   }

   const headerTitle = isCreateMode
      ? t('partnerContracts.create.title')
      : contract
        ? getPartnerContractTitle(contract)
        : t('partnerContracts.details.title');

   const isBusy = Boolean(submitting || pendingAction);

   return (
      <AppDialog
         open={open}
         onClose={isBusy ? undefined : onClose}
         fullWidth
         maxWidth="lg"
         slotProps={{
            paper: {
               sx: (theme) => ({
                  m: { xs: 1, sm: 2 },
                  width: {
                     xs: 'calc(100% - 16px)',
                     sm: 'calc(100% - 64px)',
                  },
                  height: {
                     xs: 'auto',
                     md: 'calc(100% - 64px)',
                  },
                  maxHeight: {
                     xs: 'calc(100% - 16px)',
                     sm: 'calc(100% - 64px)',
                  },
                  borderRadius: `${theme.radius.lg}px`,
                  overflowX: 'hidden',
               }),
            },
         }}
      >
         <DialogCloseButton onClick={onClose} disabled={isBusy} />

         <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
            <Box sx={{ minWidth: 0 }}>
               <Typography
                  sx={{
                     fontSize: { xs: '18px', sm: '20px' },
                     fontWeight: 600,
                     lineHeight: 1.3,
                     overflowWrap: 'anywhere',
                  }}
               >
                  {headerTitle}
               </Typography>

               <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {isCreateMode
                     ? t('partnerContracts.create.subtitle')
                     : t('partnerContracts.card.uploadedAt', {
                          date: formatDateTime(contract?.created_at),
                       })}
               </Typography>

               {!isCreateMode && contract && (
                  <StatusDot
                     label={getPartnerContractStatusLabel(contract)}
                     color={paletteKeyToColorPath(
                        getPartnerContractStatusColor(contract),
                     )}
                     sx={{ mt: 1 }}
                  />
               )}
            </Box>

            {!isCreateMode && contract && !isPartnerContractActive(contract) && (
               <Alert severity="info" sx={{ mt: 1.5 }}>
                  {t('partnerContracts.leave.closedNote')}
               </Alert>
            )}
         </DialogTitle>

         <DialogContent
            sx={{
               p: 0,
               display: 'flex',
               minHeight: 0,
               overflowX: 'hidden',
               overflowY: { xs: 'auto', md: 'hidden' },
            }}
         >
            <Box
               sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  alignItems: 'stretch',
                  width: '100%',
                  minHeight: 0,
               }}
            >
               <Box
                  sx={{
                     flex: { xs: 'none', md: '0 0 36%' },
                     minWidth: 0,
                     px: { xs: 2, sm: 3 },
                     py: { xs: 2.5, sm: 3 },
                     overflowY: { xs: 'visible', md: 'auto' },
                  }}
               >
                  {error && (
                     <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                     </Alert>
                  )}

                  {isCreateMode ? (
                     <CreateParticipantsColumn
                        counterparties={counterparties}
                        disabled={Boolean(submitting)}
                        onSelect={handleSelectCounterparty}
                        onRemove={handleRemoveCounterparty}
                     />
                  ) : (
                     <ParticipantsColumn
                        contract={contract}
                        loading={loading}
                        pendingAction={pendingAction}
                        actionError={actionError}
                        onRespond={onRespond}
                        onLeave={onLeave}
                     />
                  )}
               </Box>

               <Divider
                  flexItem
                  orientation="vertical"
                  sx={{ display: { xs: 'none', md: 'block' } }}
               />

               <Divider sx={{ display: { xs: 'block', md: 'none' } }} />

               <Box
                  sx={{
                     flex: 1,
                     minWidth: 0,
                     minHeight: 0,
                     display: 'flex',
                     flexDirection: 'column',
                     px: { xs: 2, sm: 3 },
                     py: { xs: 2.5, sm: 3 },
                  }}
               >
                  {isCreateMode ? (
                     <CreateDocumentColumn
                        title={title}
                        titleError={titleError}
                        file={file}
                        disabled={Boolean(submitting)}
                        signWithEds={signWithEds}
                        onTitleChange={handleTitleChange}
                        onFileChange={setFile}
                        onSignWithEdsChange={setSignWithEds}
                     />
                  ) : (
                     <ContractDocumentColumn
                        contract={contract}
                        loading={loading}
                        pendingAction={pendingAction}
                        actionError={actionError}
                        onResend={onResend}
                     />
                  )}
               </Box>
            </Box>
         </DialogContent>

         {isCreateMode && (
            <DialogActions
               sx={{
                  px: { xs: 2, sm: 3 },
                  pb: 3,
                  pt: 2,
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'stretch', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 1,
               }}
            >
               <Box sx={{ flex: 1, minWidth: 0 }}>
                  {(draftError || submitError) && (
                     <Alert severity="error" sx={{ py: 0.25 }}>
                        {draftError || submitError}
                     </Alert>
                  )}
               </Box>

               <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                  <Button onClick={onClose} disabled={Boolean(submitting)}>
                     {t('common.actions.cancel')}
                  </Button>

                  <Button
                     variant="contained"
                     onClick={handleSubmit}
                     disabled={Boolean(submitting)}
                  >
                     {submitting
                        ? t('common.actions.sending')
                        : t('common.actions.send')}
                  </Button>
               </Stack>
            </DialogActions>
         )}
      </AppDialog>
   );
}

PartnerContractModal.propTypes = {
   open: PropTypes.bool.isRequired,
   mode: PropTypes.oneOf(['view', 'create']).isRequired,
   contract: PropTypes.object,
   loading: PropTypes.bool,
   error: PropTypes.string,
   pendingAction: PropTypes.string,
   actionError: PropTypes.string,
   submitting: PropTypes.bool,
   submitError: PropTypes.string,
   onClose: PropTypes.func.isRequired,
   onRespond: PropTypes.func,
   onResend: PropTypes.func,
   onLeave: PropTypes.func,
   onSubmit: PropTypes.func,
};
