import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Paper, Tooltip } from '@mui/material';
// MUI: Box, Paper, Tooltip — готовые элементы вёрстки
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { DataGrid } from '@mui/x-data-grid';
// MUI DataGrid: DataGrid — таблица с данными
import { useTendersContext } from '../model/useTendersContext';
// useTendersContext — хук с логикой этого экрана
import {
   CLICKABLE_GRID_SX,
   getShortLocationLabel,
   getZebraRowClassName,
   toNumberOrNull,
   toSortString,
} from '../../../shared/helpers/data-grid.helpers';
// CLICKABLE_GRID_SX, getShortLocationLabel, getZebraRowClassName, toNumberOrNull,
//    toSortString — из data-grid.helpers
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import {
   getTenderCargoTypeLabel,
   getTenderTotalCargoWeight,
   getTenderStatusLabel,
   tenderStatusStyles,
} from '../model/tender.helpers';
// getTenderCargoTypeLabel, getTenderTotalCargoWeight, getTenderStatusLabel,
//    tenderStatusStyles — из tender.helpers
import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers

/**
 * Возвращает подписи location.
 *
 * @param {*} location
 * @returns {*}
 */
function getLocationLabel(location) {
   if (!location) {
      return i18n.t("common.empty.invalidData");
   }

   if (typeof location === 'string') {
      return location || i18n.t("common.empty.invalidData");
   }

   return location.address || location.name || location.title || i18n.t("common.empty.invalidData");
}

/**
 * Возвращает подписи money.
 *
 * @param {*} amount
 * @param {*} currency
 * @returns {string}
 */
function getMoneyLabel(amount, currency) {
   const formattedAmount = formatAmount(amount);

   if (!formattedAmount) {
      return '-';
   }

   return `${formattedAmount} ${currency || ''}`.trim();
}

/**
 * Возвращает значения заказа.
 *
 * @param {*} tender
 * @param {*} field
 * @returns {*}
 */
function getLeadValue(tender, field) {
   return tender?.lead?.[field] || tender?.[field] || null;
}

/**
 * Возвращает num заказа тендера.
 *
 * @param {*} tender
 * @returns {*}
 */
function getTenderLeadNum(tender) {
   return tender?.lead?.num ?? tender?.num ?? null;
}

/**
 * Возвращает цены тендера.
 *
 * @param {*} tender
 * @returns {*}
 */
function getTenderPrice(tender) {
   return tender?.summ || tender?.price || tender?.lead?.summ || tender?.lead?.price;
}

/**
 * Возвращает count bets тендера.
 *
 * @param {*} tender
 * @returns {*}
 */
function getTenderBetsCount(tender) {
   const betsCount = Number(tender?.bets_count);

   if (Number.isFinite(betsCount) && betsCount > 0) {
      return betsCount;
   }

   return Array.isArray(tender?.bets) ? tender.bets.length : 0;
}

/**
 * Возвращает location short тендера.
 *
 * @param {*} tender
 * @param {*} field
 * @returns {*}
 */
function getTenderShortLocation(tender, field) {
   const location = getLeadValue(tender, field);

   return toSortString(
      getShortLocationLabel(location, getLocationLabel(location)),
      i18n.t("common.empty.invalidData"),
   );
}

/**
 * Возвращает значения sort weight total тендера.
 *
 * @param {*} tender
 * @returns {*}
 */
function getTenderTotalWeightSortValue(tender) {
   const totalWeight = getTenderTotalCargoWeight(tender);

   return totalWeight > 0 ? totalWeight : null;
}

/**
 * Бейдж статуса тендера.
 *
 * @param {object} props
 * @param {object} [props.status]
 * @returns {JSX.Element}
 */
function TenderStatusChip({ status }) {
   const label =
      getTenderStatusLabel(status) || status || i18n.t("common.empty.notSpecifiedM");
   const styles = tenderStatusStyles[status] || tenderStatusStyles.new;

   return <StatusDot label={label} color={styles.color} />;
}

/**
 * Таблица тендеров.
 *
 * @param {object} props
 * @param {Array} props.tenders
 * @param {boolean} [props.isLoading=false]
 * @returns {JSX.Element}
 */
export function TendersTable({ tenders, isLoading = false }) {
   const { t } = useTranslation();

   const { openTenderDetails } = useTendersContext();

   const columns = [
      {
         field: 'name',
         headerName: t("common.fields.name"),
         flex: 1,
         minWidth: 200,
         valueGetter: (_, row) => toSortString(row?.name),
         renderCell: ({ row }) => {
            const name = String(row?.name || '').trim();
            const label = name || t("tenders.titleSingular");

            return (
               <Tooltip title={label}>
                  <Box
                     onClick={() => openTenderDetails(row)}
                     sx={{
                        color: 'primary.main',
                        cursor: 'pointer',
                        fontWeight: 600,
                        textDecoration: 'underline',
                        textUnderlineOffset: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                     }}
                  >
                     {label}
                  </Box>
               </Tooltip>
            );
         },
      },
      {
         field: 'leadNum',
         headerName: t("common.fields.orderNum"),
         width: 120,
         valueGetter: (_, row) => toNumberOrNull(getTenderLeadNum(row)),
         renderCell: ({ row }) => {
            const leadNum = getTenderLeadNum(row);

            return <Box>{leadNum ?? '-'}</Box>;
         },
      },
      {
         field: 'status',
         headerName: t("common.fields.status"),
         width: 140,
         valueGetter: (_, row) =>
            row?.status ? getTenderStatusLabel(row.status) || row.status : '',
         renderCell: ({ row }) => {
            return <TenderStatusChip status={row.status} />;
         },
      },
      {
         field: 'from_location',
         headerName: t("common.fields.origin"),
         flex: 1,
         minWidth: 140,
         valueGetter: (_, row) => getTenderShortLocation(row, 'from_location'),
         renderCell: ({ row }) => {
            const location = getLeadValue(row, 'from_location');
            const fullLabel = getLocationLabel(location);

            return (
               <Tooltip title={fullLabel}>
                  <Box>{getShortLocationLabel(location, fullLabel)}</Box>
               </Tooltip>
            );
         },
      },
      {
         field: 'to_location',
         headerName: t("common.fields.destination"),
         flex: 1,
         minWidth: 140,
         valueGetter: (_, row) => getTenderShortLocation(row, 'to_location'),
         renderCell: ({ row }) => {
            const location = getLeadValue(row, 'to_location');
            const fullLabel = getLocationLabel(location);

            return (
               <Tooltip title={fullLabel}>
                  <Box>{getShortLocationLabel(location, fullLabel)}</Box>
               </Tooltip>
            );
         },
      },
      {
         // Fixed, not flex: its content (a cargo type name, optionally
         // "+ еще N") doesn't benefit from growing, and leaving it in the
         // flex pool was taking a 3rd share of the space that
         // from_location/to_location compete for. Ellipsis + title as a
         // safety net now that it's tighter than the longest possible label.
         field: 'cargoTypes',
         headerName: t("common.fields.cargoType"),
         width: 160,
         valueGetter: (_, row) =>
            toSortString(getTenderCargoTypeLabel(row), t("common.empty.notSpecifiedM")),
         renderCell: ({ row }) => {
            const label = getTenderCargoTypeLabel(row);

            return (
               <Box
                  title={label}
                  sx={{
                     overflow: 'hidden',
                     textOverflow: 'ellipsis',
                     whiteSpace: 'nowrap',
                  }}
               >
                  {label}
               </Box>
            );
         },
      },
      {
         field: 'cargoTotalWeight',
         headerName: t("tenders.details.cargoWeight"),
         width: 120,
         align: 'right',
         headerAlign: 'right',
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => getTenderTotalWeightSortValue(row),
         renderCell: ({ row }) => {
            const totalWeight = getTenderTotalCargoWeight(row);

            return <Box>{totalWeight > 0 ? t("common.units.kg", { value: totalWeight }) : '-'}</Box>;
         },
      },
      {
         field: 'price',
         headerName: t("common.fields.price"),
         width: 140,
         align: 'right',
         headerAlign: 'right',
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => toNumberOrNull(getTenderPrice(row)),
         renderCell: ({ row }) => {
            return (
               <Box>
                  {getMoneyLabel(
                     getTenderPrice(row),
                     row.currency || row.lead?.currency,
                  )}
               </Box>
            );
         },
      },
      {
         field: 'grace_period_days',
         headerName: t("common.fields.gracePeriod"),
         width: 160,
         valueGetter: (_, row) => getLeadValue(row, 'grace_period_days'),
         renderCell: ({ row }) => {
            const gracePeriodDays = getLeadValue(row, 'grace_period_days');

            return <Box>{gracePeriodDays ? t("common.units.days", { count: gracePeriodDays }) : '-'}</Box>;
         },
      },
      {
         field: 'bets',
         headerName: t("tenders.bids.title"),
         width: 70,
         align: 'right',
         headerAlign: 'right',
         cellClassName: 'tabular-nums',
         valueGetter: (_, row) => getTenderBetsCount(row),
         renderCell: ({ row }) => {
            return <Box>{getTenderBetsCount(row)}</Box>;
         },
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
            rows={tenders}
            getRowId={(row) => row.id}
            columns={columns}
            getRowClassName={getZebraRowClassName}
            onRowDoubleClick={({ row }) => openTenderDetails(row)}
            hideFooter
            localeText={{ noRowsLabel: t("tenders.notFound") }}
            sx={CLICKABLE_GRID_SX}
         />
      </Paper>
   );
}

TendersTable.propTypes = {
   tenders: PropTypes.array.isRequired,
   isLoading: PropTypes.bool,
};
