import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Button, Paper, Tooltip } from '@mui/material';
// MUI: Box, Button, Paper, Tooltip — готовые элементы вёрстки
import { DataGrid } from '@mui/x-data-grid';
// MUI DataGrid: DataGrid — таблица с данными

import { getZebraRowClassName } from '../../../shared/helpers/data-grid.helpers';
// getZebraRowClassName — из data-grid.helpers
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import {
   getDisplayLeadStatusLabel,
   getDisplayLeadStatusStyles,
} from '../../customer-leads/model/lead.helpers';
// getDisplayLeadStatusLabel, getDisplayLeadStatusStyles — из lead.helpers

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
      return location;
   }

   return location.address || location.name || location.title || i18n.t("common.empty.invalidData");
}

/**
 * Таблица заказов.
 *
 * @param {object} props
 * @param {Array} props.leads
 * @param {object} props.selectionModel
 * @param {Function} props.onSelectionModelChange
 * @param {string} [props.rowActionLabel='']
 * @param {Function} [props.onRowAction]
 * @param {boolean} [props.isRowActionDisabled=false]
 * @param {string} [props.noRowsLabel]
 * @param {number} [props.height=320]
 * @returns {JSX.Element}
 */
export function CompactLeadsGrid({
   leads,
   selectionModel,
   onSelectionModelChange,
   rowActionLabel = '',
   onRowAction,
   isRowActionDisabled = false,
   noRowsLabel = i18n.t("manufacturers.shipments.notFound"),
   height = 320,
}) {
   const { t } = useTranslation();

   const columns = [
      {
         field: 'num',
         headerName: '№',
         width: 90,
         renderCell: ({ row }) => <Box>{row.num ?? row.id}</Box>,
      },
      {
         field: 'status',
         headerName: t("common.fields.status"),
         width: 160,
         valueGetter: (_, row) => getDisplayLeadStatusLabel(row),
         renderCell: ({ row }) => (
            <StatusDot
               label={getDisplayLeadStatusLabel(row)}
               color={getDisplayLeadStatusStyles(row).color}
            />
         ),
      },
      {
         field: 'route',
         headerName: t("common.fields.direction"),
         flex: 1,
         minWidth: 200,
         sortable: false,
         renderCell: ({ row }) => {
            const label = `${getLocationLabel(row.from_location)} → ${getLocationLabel(row.to_location)}`;

            return (
               <Tooltip title={label}>
                  <Box
                     sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%',
                     }}
                  >
                     {label}
                  </Box>
               </Tooltip>
            );
         },
      },
   ];

   if (rowActionLabel && onRowAction) {
      columns.push({
         field: 'actions',
         headerName: t("common.fields.actions"),
         width: 130,
         sortable: false,
         filterable: false,
         renderCell: ({ row }) => (
            <Button
               size="small"
               color="error"
               onClick={() => onRowAction(row)}
               disabled={isRowActionDisabled}
            >
               {rowActionLabel}
            </Button>
         ),
      });
   }

   return (
      <Paper variant="outlined" sx={{ height }}>
         <DataGrid
            rows={leads}
            getRowId={(row) => row.id}
            columns={columns}
            checkboxSelection
            disableRowSelectionOnClick
            rowSelectionModel={selectionModel}
            onRowSelectionModelChange={onSelectionModelChange}
            getRowClassName={getZebraRowClassName}
            hideFooter
            density="compact"
            localeText={{ noRowsLabel }}
            sx={{ border: 0 }}
         />
      </Paper>
   );
}

CompactLeadsGrid.propTypes = {
   leads: PropTypes.array.isRequired,
   selectionModel: PropTypes.object.isRequired,
   onSelectionModelChange: PropTypes.func.isRequired,
   rowActionLabel: PropTypes.string,
   onRowAction: PropTypes.func,
   isRowActionDisabled: PropTypes.bool,
   noRowsLabel: PropTypes.string,
   height: PropTypes.number,
};
