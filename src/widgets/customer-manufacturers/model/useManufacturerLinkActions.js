import { useCallback, useState } from 'react';
// React: useCallback, useState — локальное состояние, эффекты и мемоизация компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import {
   attachManufacturer,
   attachManufacturerToLead,
   detachManufacturer,
   detachManufacturerFromLead,
} from '../api/manufacturers.repository';
// attachManufacturer, attachManufacturerToLead, detachManufacturer,
//    detachManufacturerFromLead — запросы к API
import {
   notifyError,
   notifySuccess,
} from '../../../shared/model/notifications.store';
// notifyError, notifySuccess — глобальное состояние

/**
 * Возвращает сообщения ошибки request.
 *
 * @param {*} error
 * @param {*} fallback
 * @returns {*}
 */
function getRequestErrorMessage(error, fallback) {
   return (
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      fallback
   );
}

/**
 * Возвращает подписи заказов.
 *
 * @param {number} count
 * @returns {*}
 */
function getLeadsLabel(count) {
   return i18n.t('common.shipmentCount', { count });
}

/**
 * Возвращает сообщения rejection first.
 *
 * @param {*} results
 * @param {*} fallback
 * @returns {*}
 */
function getFirstRejectionMessage(results, fallback) {
   const rejected = results.find((result) => result.status === 'rejected');

   return rejected ? getRequestErrorMessage(rejected.reason, fallback) : fallback;
}

/**
 * @param {{ onSuccess?: () => void|Promise<void> }} [options]
 * @returns {{ attachLeads: (...args: any[]) => Promise<boolean>, detachLeads: (...args: any[]) => Promise<boolean>, addManufacturer: (...args: any[]) => Promise<boolean>, removeManufacturer: (...args: any[]) => Promise<boolean>, isSubmitting: boolean }}
 */
export function useManufacturerLinkActions({ onSuccess } = {}) {
   const [isSubmitting, setIsSubmitting] = useState(false);

   const runLeadRequests = useCallback(
      async (leadIds, request, { successVerb, errorFallback }) => {
         if (leadIds.length === 0) {
            return false;
         }

         try {
            setIsSubmitting(true);

            const results = await Promise.allSettled(leadIds.map(request));

            const fulfilled = results.filter(
               (result) => result.status === 'fulfilled',
            ).length;

            if (fulfilled === 0) {
               notifyError(getFirstRejectionMessage(results, errorFallback));

               return false;
            }

            if (fulfilled < leadIds.length) {
               notifyError(
                  i18n.t('manufacturers.bulk.result', {
                     action: successVerb,
                     done: fulfilled,
                     total: leadIds.length,
                     reason: getFirstRejectionMessage(results, errorFallback),
                  }),
               );
            } else {
               notifySuccess(`${successVerb}: ${getLeadsLabel(fulfilled)}`);
            }

            await onSuccess?.();

            return true;
         } finally {
            setIsSubmitting(false);
         }
      },
      [onSuccess],
   );

   const attachLeads = useCallback(
      (manufacturerId, leadIds) => {
         if (!manufacturerId) {
            return Promise.resolve(false);
         }

         return runLeadRequests(
            leadIds,
            (leadId) => attachManufacturerToLead(leadId, manufacturerId),
            {
               successVerb: i18n.t("manufacturers.link.success"),
               errorFallback: i18n.t("manufacturers.link.failed"),
            },
         );
      },
      [runLeadRequests],
   );

   const detachLeads = useCallback(
      (leadIds) =>
         runLeadRequests(leadIds, (leadId) => detachManufacturerFromLead(leadId), {
            successVerb: i18n.t("manufacturers.unlink.success"),
            errorFallback: i18n.t("manufacturers.unlink.failed"),
         }),
      [runLeadRequests],
   );

   const addManufacturer = useCallback(
      async (manufacturerId) => {
         try {
            setIsSubmitting(true);

            await attachManufacturer(manufacturerId);

            notifySuccess(i18n.t("manufacturers.add.success"));

            await onSuccess?.();

            return true;
         } catch (error) {
            notifyError(
               getRequestErrorMessage(error, i18n.t("manufacturers.add.failed")),
            );

            return false;
         } finally {
            setIsSubmitting(false);
         }
      },
      [onSuccess],
   );

   const removeManufacturer = useCallback(
      async (manufacturerId) => {
         try {
            setIsSubmitting(true);

            await detachManufacturer(manufacturerId);

            notifySuccess(i18n.t("manufacturers.remove.success"));

            await onSuccess?.();

            return true;
         } catch (error) {
            notifyError(
               getRequestErrorMessage(error, i18n.t("manufacturers.remove.failed")),
            );

            return false;
         } finally {
            setIsSubmitting(false);
         }
      },
      [onSuccess],
   );

   return {
      attachLeads,
      detachLeads,
      addManufacturer,
      removeManufacturer,
      isSubmitting,
   };
}
