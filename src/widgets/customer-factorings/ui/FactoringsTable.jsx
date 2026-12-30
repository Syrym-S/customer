import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Paper, Stack, Tooltip } from '@mui/material';
// MUI: Box, Paper, Stack, Tooltip — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { DataGrid } from '@mui/x-data-grid';
// MUI DataGrid: DataGrid — таблица с данными

import {
   CLICKABLE_GRID_SX,
   getZebraRowClassName,
   toNumberOrNull,
   toSortString,
   toTimestamp,
   truncateId,
} from '../../../shared/helpers/data-grid.helpers';
// CLICKABLE_GRID_SX, getZebraRowClassName, toNumberOrNull, toSortString, toTimestamp,
//    truncateId — из data-grid.helpers
import { paletteKeyToColorPath } from '../../../shared/helpers/status-color.helpers';
// paletteKeyToColorPath — из status-color.helpers
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import {
   formatDate,
   formatMoney,
   getFactoringLineTypeColor,
   getFactoringLineTypeLabel,
   getFactoringStatusColor,
   getFactoringStatusLabel,
   getPartyBin,
   getPartyFio,
   getVerificationColor,
   getVerificationLabel,
} from '../model/factorings.helpers';
// formatDate, formatMoney, getFactoringLineTypeColor, getFactoringLineTypeLabel,
//    getFactoringStatusColor, getFactoringStatusLabel, getPartyBin, getPartyFio,
//    getVerificationColor, getVerificationLabel — из factorings.helpers

/**
 * Возвращает подписи company.
 *
 * @param {*} company
 * @returns {*}
 */
function getCompanyLabel(company) {
   return company?.company_name || '-';
}

/**
 * Возвращает bin company.
 *
 * @param {*} company
 * @returns {*}
 */
function getCompanyBin(company) {
   return getPartyBin(company) || '-';
}

/**
 * Таблица факторингов.
 *
 * @param {object} props
 * @param {Array} props.factorings
 * @param {Function} [props.onOpenDetails]
 * @param {boolean} [props.isLoading=false]
 * @returns {JSX.Element}
 */
export function FactoringsTable({ factorings, onOpenDetails, isLoading = false }) {
   const { t } = useTranslation();

   const columns = [
      {
         field: 'index',
         headerName: '№',
         width: 130,
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => String(row?.index ?? row?.id ?? ''),
         renderCell: ({ row }) => {
            const value = row.index ?? row.id ?? '—';

            return (
               <Tooltip title={value}>
                  <Box
                     onClick={() => onOpenDetails(row)}
                     sx={{
                        color: 'primary.main',
                        cursor: 'pointer',
                        fontWeight: 600,
                        textDecoration: 'underline',
                        textUnderlineOffset: 2,
                        width: 'fit-content',
                     }}
                  >
                     {truncateId(value)}
                  </Box>
               </Tooltip>
            );
         },
      },
      {
         field: 'is_line',
         headerName: t("common.fields.type"),
         width: 150,
         valueGetter: (_, row) => getFactoringLineTypeLabel(row?.is_line),
         renderCell: ({ row }) => (
            <StatusDot
               label={getFactoringLineTypeLabel(row.is_line)}
               color={paletteKeyToColorPath(getFactoringLineTypeColor(row.is_line))}
            />
         ),
      },
      {
         field: 'created_at',
         headerName: t("common.fields.date"),
         width: 160,
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => toTimestamp(row?.created_at),
         renderCell: ({ row }) => <Box>{formatDate(row.created_at)}</Box>,
      },
      {
         field: 'status',
         headerName: t("common.fields.status"),
         width: 160,
         valueGetter: (_, row) =>
            row?.status ? getFactoringStatusLabel(row.status) : '',
         renderCell: ({ row }) => (
            <StatusDot
               label={getFactoringStatusLabel(row.status)}
               color={paletteKeyToColorPath(getFactoringStatusColor(row.status))}
            />
         ),
      },
      {
         field: 'factor',
         headerName: t("common.fields.factor"),
         width: 220,
         valueGetter: (_, row) => toSortString(getCompanyLabel(row?.factor), '-'),
         renderCell: ({ row }) => (
            <Stack spacing={0.25}>
               <Box>{getCompanyLabel(row.factor)}</Box>
               <Box sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {t("common.fields.binValue", { bin: getCompanyBin(row.factor) })}
               </Box>
            </Stack>
         ),
      },
      {
         field: 'forwarder',
         headerName: t("enums.participantType.forwarder"),
         width: 200,
         valueGetter: (_, row) =>
            toSortString(getCompanyLabel(row?.forwarder), '-'),
         renderCell: ({ row }) => (
            <Stack spacing={0.25}>
               <Box>{getCompanyLabel(row.forwarder)}</Box>

               <Box sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {t("common.fields.binValue", { bin: getCompanyBin(row.forwarder) })}
               </Box>

               {getPartyFio(row.forwarder) && (
                  <Box sx={{ fontSize: 12, color: 'text.secondary' }}>
                     {getPartyFio(row.forwarder)}
                  </Box>
               )}
            </Stack>
         ),
      },
      {
         field: 'verified_customer',
         headerName: t("factorings.confirmations.you"),
         width: 150,
         valueGetter: (_, row) => getVerificationLabel(row?.verified_customer),
         renderCell: ({ row }) => (
            <StatusDot
               label={getVerificationLabel(row.verified_customer)}
               color={paletteKeyToColorPath(getVerificationColor(row.verified_customer))}
            />
         ),
      },
      {
         field: 'verified_forwarder',
         headerName: t("enums.participantType.forwarder"),
         width: 150,
         valueGetter: (_, row) => getVerificationLabel(row?.verified_forwarder),
         renderCell: ({ row }) => (
            <StatusDot
               label={getVerificationLabel(row.verified_forwarder)}
               color={paletteKeyToColorPath(getVerificationColor(row.verified_forwarder))}
            />
         ),
      },
      {
         field: 'verified_factor',
         headerName: t("common.fields.factor"),
         width: 150,
         valueGetter: (_, row) => getVerificationLabel(row?.verified_factor),
         renderCell: ({ row }) => (
            <StatusDot
               label={getVerificationLabel(row.verified_factor)}
               color={paletteKeyToColorPath(getVerificationColor(row.verified_factor))}
            />
         ),
      },
      {
         field: 'deb_summ',
         headerName: t("factorings.finance.debtAmount"),
         width: 190,
         align: 'right',
         headerAlign: 'right',
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => toNumberOrNull(row?.deb_summ),
         renderCell: ({ row }) => (
            <Box>{formatMoney(row.deb_summ, row.deb_currency)}</Box>
         ),
      },
      {
         field: 'cred_summ',
         headerName: t("factorings.finance.creditAmount"),
         width: 190,
         align: 'right',
         headerAlign: 'right',
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => toNumberOrNull(row?.cred_summ),
         renderCell: ({ row }) => (
            <Box>{formatMoney(row.cred_summ, row.currency)}</Box>
         ),
      },
      {
         field: 'grace_period_days',
         headerName: t("common.fields.gracePeriod"),
         width: 160,
         valueGetter: (_, row) => row?.grace_period_days ?? null,
         renderCell: ({ row }) => (
            <Box>{row.grace_period_days ? t("common.units.days", { count: row.grace_period_days }) : '-'}</Box>
         ),
      },
   ];

   return (
      <Paper sx={{ height: '70vh', my: '10px' }}>
         <DataGrid
            // Загрузку рисует сама сетка: встроенный скелетон-оверлей строит
            // строки-заглушки по реальным колонкам и их ширине, шапка остаётся
            // видимой.
            loading={isLoading}
            slotProps={{
               loadingOverlay: {
                  variant: 'skeleton',
                  noRowsVariant: 'skeleton',
               },
            }}
            rows={factorings}
            getRowId={(row) => row.id ?? row.index}
            columns={columns}
            getRowClassName={getZebraRowClassName}
            onRowDoubleClick={({ row }) => onOpenDetails?.(row)}
            hideFooter
            localeText={{ noRowsLabel: t("factorings.notFound") }}
            sx={CLICKABLE_GRID_SX}
         />
      </Paper>
   );
}

FactoringsTable.propTypes = {
   factorings: PropTypes.array.isRequired,
   onOpenDetails: PropTypes.func,
   isLoading: PropTypes.bool,
};
