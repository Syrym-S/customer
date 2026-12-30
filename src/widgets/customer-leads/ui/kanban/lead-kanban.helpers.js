import {
   LEAD_KANBAN_COLUMNS,
   UNKNOWN_LEAD_STATUS,
} from './lead-kanban.constants';
// LEAD_KANBAN_COLUMNS, UNKNOWN_LEAD_STATUS — из lead-kanban.constants
import i18n from '../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatAmount } from '../../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { getDriverVehicleNumber } from '../../../../shared/helpers/vehicle-number.helpers';
// getDriverVehicleNumber — из vehicle-number.helpers
import { getLeadForwarderLabel } from '../../model/lead.helpers';
// getLeadForwarderLabel — из lead.helpers

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadStatus(lead) {
   return lead?.status || UNKNOWN_LEAD_STATUS;
}

/**
 * @param {object[]} leads
 * @returns {Record<string, object[]>}
 */
export function groupLeadsByStatus(leads) {
   return leads.reduce((acc, lead) => {
      const status = getLeadStatus(lead);

      if (!acc[status]) {
         acc[status] = [];
      }

      acc[status].push(lead);

      return acc;
   }, {});
}

/**
 * @param {object[]} leads
 * @returns {object[]}
 */
export function getUnknownStatusLeads(leads) {
   const knownStatuses = new Set(
      LEAD_KANBAN_COLUMNS.map((column) => column.status),
   );

   return leads.filter((lead) => !knownStatuses.has(getLeadStatus(lead)));
}

/**
 * @param {object|string|null|undefined} location
 * @returns {string}
 */
export function getLocationLabel(location) {
   if (!location) {
      return i18n.t("common.empty.notSpecifiedN");
   }

   if (typeof location === 'string') {
      return location || i18n.t("common.empty.notSpecifiedN");
   }

   return location.address || location.name || location.title || i18n.t("common.empty.notSpecifiedN");
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadForwarderName(lead) {
   return getLeadForwarderLabel(lead, i18n.t("leads.forwarder.notAssigned"));
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadRouteLabel(lead) {
   return `${getLocationLabel(lead?.from_location.city)} → ${getLocationLabel(
      lead?.to_location.city,
   )}`;
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadCargoLabel(lead) {
   return lead?.cargo?.type || lead?.cargo?.name || i18n.t("common.empty.cargoNotSpecified");
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadPriceLabel(lead) {
   const formattedAmount = formatAmount(lead?.summ);

   if (!formattedAmount) {
      return i18n.t("common.empty.priceNotSpecified");
   }

   return `${formattedAmount} ${lead.currency || ''}`.trim();
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadResponsibleLabel(lead) {
   const driver = lead?.driver;
   const forwarder = lead?.forwarder;

   const driverName = driver?.person_fio || '';

   if (driverName) {
      const vehicleNumber = getDriverVehicleNumber(driver, lead);

      return vehicleNumber ? `${driverName} · ${vehicleNumber}` : driverName;
   }

   const forwarderName = forwarder?.fullName || forwarder?.companyName || '';

   return forwarderName || i18n.t("leads.details.ownerNotSpecified");
}

/**
 * @param {object[]} leads
 * @returns {number}
 */
export function getLeadColumnTotal(leads) {
   return leads.reduce((total, lead) => {
      const amount = Number(lead?.summ);

      if (Number.isNaN(amount)) {
         return total;
      }

      return total + amount;
   }, 0);
}

/**
 * @param {object[]} leads
 * @returns {string}
 */
export function getLeadColumnTotalLabel(leads) {
   const total = getLeadColumnTotal(leads);

   if (!total) {
      return '';
   }

   return `${formatAmount(total)} KZT`;
}
