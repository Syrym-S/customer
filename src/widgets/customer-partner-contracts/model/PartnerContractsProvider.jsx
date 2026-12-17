import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
   acceptPartnerContract,
   createPartnerContract,
   denyPartnerContract,
   fetchPartnerContract,
   fetchPartnerContracts,
   leavePartnerContract,
   resendPartnerContract,
} from '../api/partner-contracts.api';
import { PartnerContractsContext } from './PartnerContractsContext';
import {
   notificationDomainEventNames,
   subscribeToNotificationDomainEvent,
} from '../../../shared/model/notification-domain-events';
import {
   PARTICIPANT_STATUS,
   PARTNER_CONTRACT_ACTION,
   getPartnerContractId,
   getPartnerContractsTotal,
   normalizePartnerContractsResponse,
   unwrapPartnerContract,
} from './partner-contracts.helpers';

const PER_PAGE = 20;

export function PartnerContractsProvider({ children }) {
   const { t } = useTranslation();

   const [contracts, setContracts] = useState([]);
   const [page, setPage] = useState(1);
   const [total, setTotal] = useState(0);

   const [isLoading, setIsLoading] = useState(false);
   const [loadError, setLoadError] = useState('');

   const [selectedContract, setSelectedContract] = useState(null);
   const [isDetailsOpen, setIsDetailsOpen] = useState(false);
   const [isDetailsLoading, setIsDetailsLoading] = useState(false);
   const [detailsError, setDetailsError] = useState('');

   const [isCreateOpen, setIsCreateOpen] = useState(false);
   const [isCreating, setIsCreating] = useState(false);
   const [createError, setCreateError] = useState('');

   const [pendingAction, setPendingAction] = useState(null);
   const [actionError, setActionError] = useState('');

   const loadContracts = useCallback(
      async ({ withLoader = true, targetPage = page } = {}) => {
         try {
            if (withLoader) {
               setIsLoading(true);
            }

            setLoadError('');

            const response = await fetchPartnerContracts({
               page: targetPage,
               perPage: PER_PAGE,
            });

            const results = normalizePartnerContractsResponse(response);

            setContracts(results);
            setTotal(getPartnerContractsTotal(response, results.length));
         } catch (error) {
            setLoadError(
               error.response?.data?.message ||
                  error.message ||
                  t('partnerContracts.loadFailed'),
            );
         } finally {
            if (withLoader) {
               setIsLoading(false);
            }
         }
      },
      [page, t],
   );

   useEffect(() => {
      loadContracts({ withLoader: true, targetPage: page });
   }, [loadContracts, page]);

   const applyContractUpdate = useCallback((response) => {
      const updated = unwrapPartnerContract(response);

      if (!updated) {
         return;
      }

      const updatedId = getPartnerContractId(updated);

      setSelectedContract(updated);
      setContracts((prevContracts) =>
         prevContracts.map((contract) =>
            getPartnerContractId(contract) === updatedId ? updated : contract,
         ),
      );
   }, []);

   const openContractDetails = useCallback(
      async (contract) => {
         const contractId = getPartnerContractId(contract);

         setSelectedContract(contract ?? null);
         setIsDetailsOpen(true);
         setDetailsError('');
         setActionError('');

         if (!contractId) {
            return;
         }

         try {
            setIsDetailsLoading(true);

            const response = await fetchPartnerContract(contractId);

            setSelectedContract(unwrapPartnerContract(response));
         } catch (error) {
            setDetailsError(
               error.response?.data?.message ||
                  error.message ||
                  t('partnerContracts.detailsFailed'),
            );
         } finally {
            setIsDetailsLoading(false);
         }
      },
      [t],
   );

   const closeContractDetails = useCallback(() => {
      setIsDetailsOpen(false);
      setSelectedContract(null);
      setDetailsError('');
      setActionError('');
   }, []);

   const openCreateContract = useCallback(() => {
      setCreateError('');
      setIsCreateOpen(true);
   }, []);

   const closeCreateContract = useCallback(() => {
      setIsCreateOpen(false);
      setCreateError('');
   }, []);

   const selectedContractId = getPartnerContractId(selectedContract);

   useEffect(
      () =>
         subscribeToNotificationDomainEvent(
            notificationDomainEventNames.agreementsChanged,
            () => {
               loadContracts({ withLoader: false, targetPage: page });

               if (!isDetailsOpen || !selectedContractId) {
                  return;
               }

               fetchPartnerContract(selectedContractId)
                  .then((response) => {
                     setSelectedContract(unwrapPartnerContract(response));
                  })
                  .catch((error) => {
                     console.error(
                        'Не удалось обновить детали договора после уведомления:',
                        error,
                     );
                  });
            },
         ),
      [isDetailsOpen, loadContracts, page, selectedContractId],
   );

   const submitContract = useCallback(
      async ({ file, participants }) => {
         try {
            setIsCreating(true);
            setCreateError('');

            await createPartnerContract({ file, participants });

            setIsCreateOpen(false);
            setPage(1);
            await loadContracts({ withLoader: false, targetPage: 1 });

            return true;
         } catch (error) {
            setCreateError(
               error.response?.data?.message ||
                  error.message ||
                  t('partnerContracts.create.failed'),
            );

            return false;
         } finally {
            setIsCreating(false);
         }
      },
      [loadContracts, t],
   );

   const runContractAction = useCallback(
      async (action, request, failedKey) => {
         const contractId = getPartnerContractId(selectedContract);

         if (!contractId) {
            return false;
         }

         try {
            setPendingAction(action);
            setActionError('');

            applyContractUpdate(await request(contractId));

            return true;
         } catch (error) {
            setActionError(
               error.response?.data?.message || error.message || t(failedKey),
            );

            return false;
         } finally {
            setPendingAction(null);
         }
      },
      [applyContractUpdate, selectedContract, t],
   );

   const respondToContract = useCallback(
      (decision) =>
         decision === PARTICIPANT_STATUS.DENIED
            ? runContractAction(
                 PARTNER_CONTRACT_ACTION.DENY,
                 denyPartnerContract,
                 'partnerContracts.respond.failed',
              )
            : runContractAction(
                 PARTNER_CONTRACT_ACTION.ACCEPT,
                 acceptPartnerContract,
                 'partnerContracts.respond.failed',
              ),
      [runContractAction],
   );

   const resendContract = useCallback(
      ({ file } = {}) =>
         runContractAction(
            PARTNER_CONTRACT_ACTION.RESEND,
            (contractId) => resendPartnerContract(contractId, { file }),
            'partnerContracts.resend.failed',
         ),
      [runContractAction],
   );

   const leaveContract = useCallback(
      () =>
         runContractAction(
            PARTNER_CONTRACT_ACTION.LEAVE,
            leavePartnerContract,
            'partnerContracts.leave.failed',
         ),
      [runContractAction],
   );

   const value = useMemo(
      () => ({
         contracts,
         page,
         setPage,
         pageCount: Math.max(1, Math.ceil(total / PER_PAGE)),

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
         reloadContracts: loadContracts,
      }),
      [
         contracts,
         page,
         total,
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
         loadContracts,
      ],
   );

   return (
      <PartnerContractsContext.Provider value={value}>
         {children}
      </PartnerContractsContext.Provider>
   );
}

PartnerContractsProvider.propTypes = {
   children: PropTypes.node.isRequired,
};
