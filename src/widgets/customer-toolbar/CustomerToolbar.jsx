import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки
import { CreateLeadButton } from '../../features/create-lead/ui/CreateLeadButton';
// CreateLeadButton — дочерний компонент
import { ExportLeadsReportButton } from '../../features/export-leads-report/ui/ExportLeadsReportButton';
// ExportLeadsReportButton — дочерний компонент

/**
 * Панель инструментов заказчика.
 * @returns {JSX.Element}
 */
export function CustomerToolbar() {
   return (
      <Box
         sx={{
            p: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 2,
         }}
      >
         <ExportLeadsReportButton />
         <CreateLeadButton />
      </Box>
   );
}
