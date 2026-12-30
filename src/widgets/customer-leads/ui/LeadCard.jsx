import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { alpha, Box, Stack, Typography } from '@mui/material';
// MUI: alpha, Box, Stack, Typography — готовые элементы вёрстки
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
// Иконка LocalShippingOutlined из набора MUI

import { useLeadsContext } from '../model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import { normalizeLocationValue } from '../model/lead-edit-form.helpers';
// normalizeLocationValue — из lead-edit-form.helpers
import {
   formatLeadDate,
   getDisplayLeadStatusLabel,
   getDisplayLeadStatusStyles,
   getLeadForwarderLabel,
   getLeadStatusLabel,
   getLeadStatusStyles,
   isDraftLead,
} from '../model/lead.helpers';
// formatLeadDate, getDisplayLeadStatusLabel, getDisplayLeadStatusStyles,
//    getLeadForwarderLabel, getLeadStatusLabel, getLeadStatusStyles, isDraftLead — из
//    lead.helpers
import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import { getShortLocationLabel } from '../../../shared/helpers/data-grid.helpers';
// getShortLocationLabel — из data-grid.helpers
import { CardRouteLine } from '../../../shared/ui/CardRouteLine';
// CardRouteLine — дочерний компонент

/**
 * Возвращает подписи summary груза.
 *
 * @param {Array} cargos
 * @returns {*}
 */
function getCargoSummaryLabel(cargos) {
   if (!Array.isArray(cargos) || cargos.length === 0) {
      return null;
   }

   const totalWeight = cargos.reduce(
      (sum, cargo) => (typeof cargo?.weight_kg === 'number' ? sum + cargo.weight_kg : sum),
      0,
   );

   const countLabel = i18n.t('common.cargoCount', { count: cargos.length });

   return totalWeight > 0
      ? i18n.t('common.units.cargoSummary', {
           cargoCount: countLabel,
           weight: totalWeight,
        })
      : countLabel;
}

const cardContainerSx = {
   p: 3,
   border: '2px solid',
   borderColor: 'divider',
   borderRadius: 4,
   backgroundColor: 'background.paper',
   boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
   transition: '0.2s ease',
   cursor: 'pointer',
   '&:hover': {
      borderColor: 'primary.light',
      boxShadow: '0 8px 24px rgba(33, 150, 243, 0.12)',
   },
};

/**
 * Карточка заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @returns {JSX.Element}
 */
export function LeadCard({ lead }) {
   const { t } = useTranslation();
   const { setOpenLead } = useLeadsContext();

   function handleOpenLead() {
      setOpenLead(lead);
   }

   if (isDraftLead(lead)) {
      return (
         <Box
            onClick={handleOpenLead}
            role="button"
            tabIndex={0}
            sx={(theme) => ({
               ...cardContainerSx,
               backgroundColor: alpha(theme.palette.warning.main, 0.08),
            })}
         >
            <Stack spacing={2}>
               <Stack direction="row" spacing={0.75} alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                     #{lead.num || '—'}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                     ·
                  </Typography>

                  <StatusDot
                     label={getDisplayLeadStatusLabel(lead)}
                     color={getDisplayLeadStatusStyles(lead).color}
                  />
               </Stack>

               <Typography variant="body2" color="text.secondary">
                  {formatLeadDate(lead.created_at)}
               </Typography>
            </Stack>
         </Box>
      );
   }

   function hasValue(value) {
      return value !== null && value !== undefined && value !== '';
   }

   const forwarderLabel = getLeadForwarderLabel(lead, t("common.empty.notSpecifiedM"));

   const fromFullLabel = normalizeLocationValue(lead.from_location);
   const toFullLabel = normalizeLocationValue(lead.to_location);
   const fromShortLabel = getShortLocationLabel(lead.from_location, fromFullLabel);
   const toShortLabel = getShortLocationLabel(lead.to_location, toFullLabel);

   const waypointsCount = Array.isArray(lead.waypoints) ? lead.waypoints.length : 0;
   const cargoSummaryLabel = getCargoSummaryLabel(lead.cargos);

   return (
      <Box
         onClick={handleOpenLead}
         role="button"
         tabIndex={0}
         sx={{
            p: 3,
            border: '2px solid',
            borderColor: 'divider',
            borderRadius: 4,
            backgroundColor: 'background.paper',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            transition: '0.2s ease',
            cursor: 'pointer',
            '&:hover': {
               borderColor: 'primary.light',
               boxShadow: '0 8px 24px rgba(33, 150, 243, 0.12)',
            },
         }}
      >
         <Stack spacing={2}>
            <Box>
               <Typography
                  sx={{
                     lineHeight: 1.3,
                     fontSize: {
                        xs: '17px',
                        sm: '19px',
                     },
                     fontWeight: 600,
                  }}
               >
                  {forwarderLabel}
               </Typography>

               <Stack
                  direction="row"
                  spacing={0.75}
                  alignItems="center"
                  sx={{ mt: 0.5, color: 'text.secondary' }}
               >
                  <Typography variant="body2" color="text.secondary">
                     #{lead.num || '—'}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                     ·
                  </Typography>

                  <StatusDot
                     label={getLeadStatusLabel(lead.status)}
                     color={getLeadStatusStyles(lead.status).color}
                  />
               </Stack>
            </Box>

            <CardRouteLine
               fromLabel={fromShortLabel}
               fromTitle={fromFullLabel}
               toLabel={toShortLabel}
               toTitle={toFullLabel}
               waypointsCount={waypointsCount}
            />

            {cargoSummaryLabel && (
               <Stack direction="row" alignItems="center" spacing={0.75}>
                  <LocalShippingOutlinedIcon
                     sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0 }}
                  />

                  <Typography variant="body2" color="text.secondary">
                     {cargoSummaryLabel}
                  </Typography>
               </Stack>
            )}

            <Stack direction="row" spacing={1}>
               <InfoBadge
                  label={t("common.fields.price")}
                  value={
                     hasValue(lead.summ)
                        ? `${formatAmount(lead.summ)} ${lead.currency}`
                        : t("common.empty.notSpecifiedN")
                  }
                  accent
               />

               {hasValue(lead.grace_period_days) && (
                  <InfoBadge
                     label={t("common.fields.gracePeriod")}
                     value={t("common.units.days", { count: lead.grace_period_days })}
                  />
               )}
            </Stack>
         </Stack>
      </Box>
   );
}

/**
 * Бейдж сведений.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string|number} [props.value]
 * @param {boolean} [props.accent=false]
 * @param {object} [props.sx={}]
 * @returns {JSX.Element}
 */
function InfoBadge({ label, value, accent = false, sx = {} }) {
   const { t } = useTranslation();

   return (
      <Box
         sx={{
            px: 1.5,
            py: 1,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            backgroundColor: 'grey.50',
            minWidth: 0,
            ...sx,
         }}
      >
         <Typography
            sx={{
               fontSize: 11,
               lineHeight: 1.2,
               color: 'text.secondary',
               mb: 0.25,
            }}
         >
            {label}
         </Typography>

         <Typography
            variant="dataEmphasis"
            sx={{
               color: accent ? 'primary.main' : 'text.primary',
            }}
         >
            {value || t("common.empty.notSpecifiedN")}
         </Typography>
      </Box>
   );
}

LeadCard.propTypes = {
   lead: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      num: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      status: PropTypes.string.isRequired,
      is_draft: PropTypes.bool,
      created_at: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
      from_location: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
      to_location: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
      waypoints: PropTypes.array,
      cargos: PropTypes.array,
      summ: PropTypes.number,
      currency: PropTypes.string,
      grace_period_days: PropTypes.number,
      forwarder: PropTypes.shape({
         id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
         fullName: PropTypes.string,
         companyName: PropTypes.string,
         companyBin: PropTypes.string,
         phone: PropTypes.string,
      }),
   }).isRequired,
};

InfoBadge.propTypes = {
   label: PropTypes.string.isRequired,
   value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
   accent: PropTypes.bool,
   sx: PropTypes.object,
};
