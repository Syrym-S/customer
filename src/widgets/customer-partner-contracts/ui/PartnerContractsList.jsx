import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { useNavigate, useParams } from 'react-router-dom';
// react-router-dom: useNavigate, useParams — навигация и параметры маршрута
import { Alert, Box, Button, Pagination, Stack, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Pagination, Stack, Typography — готовые элементы вёрстки
import AddRoundedIcon from '@mui/icons-material/AddRounded';
// Иконка AddRounded из набора MUI

import { PageContainer } from '../../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
// CardsListSkeleton — дочерний компонент
import { PartnerContractsCardsList } from './PartnerContractsCardsList';
// PartnerContractsCardsList — дочерний компонент
import { PartnerContractModal } from './PartnerContractModal';
// PartnerContractModal — дочерний компонент
import { usePartnerContractsContext } from '../model/usePartnerContractsContext';
// usePartnerContractsContext — хук с логикой этого экрана

/**
 * Список договоров партнёра.
 * @returns {JSX.Element}
 */
export function PartnerContractsList() {
   const { t } = useTranslation();

   const navigate = useNavigate();
   const { contractId: routeContractId } = useParams();

   const {
      contracts,
      page,
      setPage,
      pageCount,

      isLoading,
      loadError,

      selectedContract,
      isDetailsOpen,
      isDetailsLoading,
      detailsError,

      isCreateOpen,
      isCreating,
      createError,

      pendingAction,
      actionError,

      openContractDetails,
      closeContractDetails,
      openCreateContract,
      closeCreateContract,
      submitContract,
      respondToContract,
      resendContract,
      leaveContract,
   } = usePartnerContractsContext();

   function handleCloseDetails() {
      closeContractDetails();

      if (routeContractId) {
         navigate('/customer/contracts', { replace: true });
      }
   }

   return (
      <PageContainer>
         <Stack spacing={3}>
            <Box
               sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  flexDirection: { xs: 'column', sm: 'row' },
               }}
            >
               <Box>
                  <Typography variant="h6" fontWeight={600}>
                     {t('partnerContracts.title')}
                  </Typography>

                  <Typography color="text.secondary" fontSize={14}>
                     {t('partnerContracts.subtitle')}
                  </Typography>
               </Box>

               <Button
                  variant="contained"
                  startIcon={<AddRoundedIcon />}
                  onClick={openCreateContract}
                  sx={{ width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}
               >
                  {t('partnerContracts.create.action')}
               </Button>
            </Box>

            {loadError && <Alert severity="error">{loadError}</Alert>}

            <Box>
               {isLoading ? (
                  <CardsListSkeleton padding={0} />
               ) : (
                  <PartnerContractsCardsList
                     contracts={contracts}
                     onOpenDetails={openContractDetails}
                  />
               )}

               {pageCount > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                     <Pagination
                        page={page}
                        count={pageCount}
                        onChange={(_, nextPage) => setPage(nextPage)}
                        color="primary"
                        shape="rounded"
                     />
                  </Box>
               )}
            </Box>
         </Stack>

         <PartnerContractModal
            open={isDetailsOpen}
            mode="view"
            contract={selectedContract}
            loading={isDetailsLoading}
            error={detailsError}
            pendingAction={pendingAction}
            actionError={actionError}
            onClose={handleCloseDetails}
            onRespond={respondToContract}
            onResend={resendContract}
            onLeave={leaveContract}
         />

         <PartnerContractModal
            open={isCreateOpen}
            mode="create"
            submitting={isCreating}
            submitError={createError}
            onClose={closeCreateContract}
            onSubmit={submitContract}
         />
      </PageContainer>
   );
}
