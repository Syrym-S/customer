import { useCallback } from 'react';
// React: useCallback — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Stack, Tab, Tabs, Typography } from '@mui/material';
// MUI: Box, Stack, Tab, Tabs, Typography — готовые элементы вёрстки
import { useSearchParams } from 'react-router-dom';
// react-router-dom: useSearchParams — навигация и параметры маршрута

import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import {
   ALL_MANUFACTURERS_VALUE,
   ManufacturerLeadsTab,
} from '../../widgets/customer-manufacturers/ui/ManufacturerLeadsTab';
// ALL_MANUFACTURERS_VALUE, ManufacturerLeadsTab — из ManufacturerLeadsTab
import { ManufacturerLinksTab } from '../../widgets/customer-manufacturers/ui/ManufacturerLinksTab';
// ManufacturerLinksTab — дочерний компонент
import { useMyManufacturers } from '../../widgets/customer-manufacturers/model/useManufacturers';
// useManufacturers — хук с логикой этого экрана
import { useLeadsPool } from '../../widgets/customer-manufacturers/model/useLeadsPool';
// useLeadsPool — хук с логикой этого экрана

const TABS = {
   LEADS: 'leads',
   MANUFACTURERS: 'manufacturers',
};

/**
 * Возвращает вкладки активной.
 *
 * @param {number} searchParams
 * @returns {boolean}
 */
function getActiveTab(searchParams) {
   return searchParams.get('tab') === TABS.MANUFACTURERS
      ? TABS.MANUFACTURERS
      : TABS.LEADS;
}

/**
 * Страница производителей.
 * @returns {JSX.Element}
 */
export function ManufacturersPage() {
   const { t } = useTranslation();

   const [searchParams, setSearchParams] = useSearchParams();

   const activeTab = getActiveTab(searchParams);
   const manufacturerFilter =
      searchParams.get('manufacturer') || ALL_MANUFACTURERS_VALUE;

   const leadsManufacturerId =
      activeTab === TABS.LEADS && manufacturerFilter !== ALL_MANUFACTURERS_VALUE
         ? manufacturerFilter
         : '';

   const {
      manufacturers,
      isLoading: isManufacturersLoading,
      error: manufacturersError,
      reloadManufacturers,
   } = useMyManufacturers();

   const {
      leads,
      isLoading: isLeadsLoading,
      error: leadsError,
      reloadLeads,
   } = useLeadsPool(leadsManufacturerId);

   const updateParams = useCallback(
      (nextTab, nextManufacturerId) => {
         const nextParams = {};

         if (nextTab !== TABS.LEADS) {
            nextParams.tab = nextTab;
         }

         if (nextManufacturerId && nextManufacturerId !== ALL_MANUFACTURERS_VALUE) {
            nextParams.manufacturer = nextManufacturerId;
         }

         setSearchParams(nextParams);
      },
      [setSearchParams],
   );

   function handleTabChange(_, nextTab) {
      updateParams(nextTab, manufacturerFilter);
   }

   function handleManufacturerFilterChange(nextManufacturerId) {
      updateParams(TABS.LEADS, nextManufacturerId);
   }

   function handleOpenManufacturerLeads(manufacturerId) {
      updateParams(TABS.LEADS, manufacturerId);
   }

   return (
      <PageContainer>
         <Stack spacing={3}>
            <Box>
               <Typography variant="h6" fontWeight={600}>
                  {t("manufacturers.title")}
               </Typography>

               <Typography color="text.secondary" fontSize={14}>
                  {t("manufacturers.subtitle")}
               </Typography>
            </Box>

            <Tabs
               value={activeTab}
               onChange={handleTabChange}
               variant="scrollable"
               scrollButtons="auto"
               sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
            >
               <Tab value={TABS.LEADS} label={t("manufacturers.tabs.linking")} />

               <Tab value={TABS.MANUFACTURERS} label={t("manufacturers.tabs.linked")} />
            </Tabs>

            {activeTab === TABS.LEADS ? (
               <ManufacturerLeadsTab
                  leads={leads}
                  isLoading={isLeadsLoading}
                  error={leadsError}
                  reloadLeads={reloadLeads}
                  manufacturerOptions={manufacturers}
                  manufacturerFilter={manufacturerFilter}
                  onManufacturerFilterChange={handleManufacturerFilterChange}
               />
            ) : (
               <ManufacturerLinksTab
                  manufacturers={manufacturers}
                  isLoading={isManufacturersLoading || isLeadsLoading}
                  error={manufacturersError || leadsError}
                  leads={leads}
                  reloadManufacturers={reloadManufacturers}
                  reloadLeads={reloadLeads}
                  onOpenManufacturerLeads={handleOpenManufacturerLeads}
               />
            )}
         </Stack>
      </PageContainer>
   );
}
