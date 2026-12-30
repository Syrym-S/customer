import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { useLeadsContext } from '../../model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import { LEAD_KANBAN_COLUMNS } from './lead-kanban.constants';
// LEAD_KANBAN_COLUMNS — из lead-kanban.constants
import {
   getUnknownStatusLeads,
   groupLeadsByStatus,
} from './lead-kanban.helpers';
// getUnknownStatusLeads, groupLeadsByStatus — из lead-kanban.helpers
import { LeadKanbanColumn } from './LeadKanbanColumn';
// LeadKanbanColumn — дочерний компонент

/**
 * Компонент канбана заказов.
 *
 * @param {object} props
 * @param {object} [props.leads]
 * @returns {JSX.Element}
 */
export function LeadsKanbanBoard({ leads }) {
   const { t } = useTranslation();

   const { setOpenLead } = useLeadsContext();

   const groupedLeads = groupLeadsByStatus(leads);
   const unknownStatusLeads = getUnknownStatusLeads(leads);

   return (
      <Box
         sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            overflowY: 'hidden',
            px: 1,
            py: 1,
            minHeight: '72vh',
            backgroundColor: 'background.default',
         }}
      >
         {LEAD_KANBAN_COLUMNS.map((column) => (
            <LeadKanbanColumn
               key={column.status}
               title={t(column.titleKey)}
               leads={groupedLeads[column.status] || []}
               accentColor={column.accentColor}
               onOpenLead={setOpenLead}
            />
         ))}

         {unknownStatusLeads.length > 0 && (
            <LeadKanbanColumn
               title={t("enums.leadStatusFilter.other")}
               leads={unknownStatusLeads}
               accentColor="default"
               onOpenLead={setOpenLead}
            />
         )}
      </Box>
   );
}
