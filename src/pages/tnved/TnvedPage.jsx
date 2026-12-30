import { Typography } from '@mui/material';
// MUI: Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import { TnvedTable } from '../../widgets/customer-tnved/ui/TnvedTable';
// TnvedTable — дочерний компонент

/**
 * Страница ТН ВЭД.
 * @returns {JSX.Element}
 */
export function TnvedPage() {
   const { t } = useTranslation();

   return (
      <PageContainer>
         <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            {t("nav.tnved")}
         </Typography>

         <TnvedTable />
      </PageContainer>
   );
}
