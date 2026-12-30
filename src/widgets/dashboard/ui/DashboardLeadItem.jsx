import { Box, Chip, Divider, Paper, Stack, Typography } from "@mui/material";
// MUI: Box, Chip, Divider, Paper, Stack, Typography — готовые элементы вёрстки
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useNavigate } from "react-router-dom";
// react-router-dom: useNavigate — навигация и параметры маршрута

import { normalizeLocationValue } from "../../customer-leads/model/lead-edit-form.helpers";
// normalizeLocationValue — из lead-edit-form.helpers
import {
  getDisplayLeadStatusLabel,
  getDisplayLeadStatusStyles,
} from "../../customer-leads/model/lead.helpers";
// getDisplayLeadStatusLabel, getDisplayLeadStatusStyles — из lead.helpers
import { formatAmount } from "../../../shared/helpers/currency-format.helpers";
// formatAmount — из currency-format.helpers
import { StatusDot } from "../../../shared/ui/StatusDot";
// StatusDot — дочерний компонент

/**
 * Форматирует для показа location.
 *
 * @param {*} location
 * @returns {*}
 */
function formatLocation(location) {
  return normalizeLocationValue(location) || i18n.t("common.empty.addressNotSpecified");
}

/**
 * Проверяет значения.
 *
 * @param {*} value
 * @returns {boolean}
 */
function hasValue(value) {
  return value !== null && value !== undefined && value !== "";
}

/**
 * Форматирует для показа цены заказа.
 *
 * @param {*} lead
 * @returns {*}
 */
function formatLeadPrice(lead) {
  const price = hasValue(lead?.summ) ? lead.summ : lead?.cargo_price;
  const formattedAmount = formatAmount(price);

  if (!formattedAmount) {
    return i18n.t("common.empty.priceNotSpecified");
  }

  return `${formattedAmount} ${lead?.currency || ""}`.trim();
}

/**
 * Проверяет coordinates маршрута.
 *
 * @param {*} lead
 * @returns {boolean}
 */
function hasRouteCoordinates(lead) {
  return Boolean(
    lead?.from_location?.lat &&
    lead?.from_location?.lon &&
    lead?.to_location?.lat &&
    lead?.to_location?.lon,
  );
}

/**
 * Бейдж статуса заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} [props.isWaitingForDriver=false]
 * @returns {JSX.Element}
 */
export function LeadStatusChip({ lead, isWaitingForDriver = false }) {
  return (
    <StatusDot
      label={getDisplayLeadStatusLabel(lead, { isWaitingForDriver })}
      color={getDisplayLeadStatusStyles(lead, { isWaitingForDriver }).color}
    />
  );
}

LeadStatusChip.propTypes = {
  lead: PropTypes.object.isRequired,
  isWaitingForDriver: PropTypes.bool,
};

/**
 * Элемент заказа дашборда.
 *
 * @param {object} props
 * @param {object} [props.lead]
 * @param {object} [props.isSelected]
 * @param {object} [props.isHovered]
 * @param {object} [props.onSelectLead]
 * @param {object} [props.onHoverLead]
 * @param {object} [props.onLeaveLead]
 * @returns {JSX.Element}
 */
export function DashboardLeadItem({
  lead,
  isSelected,
  isHovered,
  onSelectLead,
  onHoverLead,
  onLeaveLead,
}) {
  const { t } = useTranslation();

  const navigate = useNavigate();

  const leadId = lead?.id;
  const hasRoute = hasRouteCoordinates(lead);

  function handleClick() {
    onSelectLead?.(leadId);
  }

  function handleMouseEnter() {
    onHoverLead?.(leadId);
  }

  function handleMouseLeave() {
    onLeaveLead?.();
  }

  function handleDoubleClick() {
    if (!leadId) {
      return;
    }

    navigate(`/customer/leads/${leadId}`);
  }

  return (
    <Paper
      variant="outlined"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDoubleClick={handleDoubleClick}
      sx={{
        p: 1.5,
        borderRadius: 2,
        cursor: "pointer",
        transition: "0.2s ease",
        borderColor: isSelected || isHovered ? "primary.main" : "divider",
        backgroundColor: isSelected
          ? "primary.50"
          : isHovered
            ? "rgba(33, 150, 243, 0.04)"
            : "background.paper",
        boxShadow:
          isSelected || isHovered
            ? "0 6px 18px rgba(33, 150, 243, 0.16)"
            : "none",
        "&:hover": {
          borderColor: "primary.light",
          boxShadow: "0 6px 18px rgba(33, 150, 243, 0.12)",
        },
      }}
    >
      <Stack spacing={1.25}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 0.75,
            minWidth: 0,
          }}
        >
          <Chip
            label={t("leads.details.number", { num: lead?.num || lead?.id || "—" })}
            size="small"
            color={isSelected ? "primary" : "default"}
            variant={isSelected ? "filled" : "outlined"}
            sx={{
              fontWeight: 600,
              borderRadius: 999,
            }}
          />

          {lead?.status && <LeadStatusChip lead={lead} />}
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary">
            {t("common.fields.origin")}
          </Typography>

          <Typography
            fontWeight={500}
            sx={{
              fontSize: 13,
              lineHeight: 1.35,
            }}
          >
            {formatLocation(lead?.from_location)}
          </Typography>
        </Box>

        <Divider />

        <Box>
          <Typography variant="caption" color="text.secondary">
            {t("common.fields.destination")}
          </Typography>

          <Typography
            fontWeight={500}
            sx={{
              fontSize: 13,
              lineHeight: 1.35,
            }}
          >
            {formatLocation(lead?.to_location)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: "primary.main",
            }}
          >
            {formatLeadPrice(lead)}
          </Typography>

          {!hasRoute && (
            <Chip
              label={t("map.noCoordinates")}
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Box>
      </Stack>
    </Paper>
  );
}
