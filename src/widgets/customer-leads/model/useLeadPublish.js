import { useCallback, useState } from 'react';
// React: useCallback, useState — локальное состояние, эффекты и мемоизация компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import { publishLead } from '../api/leads.repository';
// publishLead — запросы к API
import { useLeadsContext } from './useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import { notifyError } from '../../../shared/model/notifications.store';
// notifyError — глобальное состояние

/**
 * @returns {{ publishDraft: (leadId: string|number) => Promise<boolean>, isPublishing: boolean }}
 */
export function useLeadPublish() {
   const { reloadLeads } = useLeadsContext();
   const [isPublishing, setIsPublishing] = useState(false);

   const publishDraft = useCallback(
      async (leadId) => {
         if (!leadId || isPublishing) {
            return false;
         }

         try {
            setIsPublishing(true);

            await publishLead(leadId);
            await reloadLeads({ withLoader: false });

            return true;
         } catch (error) {
            const message =
               error.response?.data?.message ||
               error.message ||
               i18n.t("leads.publish.failed");

            notifyError(message);

            return false;
         } finally {
            setIsPublishing(false);
         }
      },
      [isPublishing, reloadLeads],
   );

   return { publishDraft, isPublishing };
}
