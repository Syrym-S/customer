import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { toApiTimestamp } from '../../../shared/helpers/date.helpers';
// toApiTimestamp — из date.helpers
import { mapLeadFromApi } from '../../customer-leads/model/lead.adapter';
// mapLeadFromApi — приведение ответа API к модели
import { normalizeLocationValue } from '../../customer-leads/model/lead-edit-form.helpers';
// normalizeLocationValue — из lead-edit-form.helpers
import { formatLeadDate } from '../../customer-leads/model/lead.helpers';
// formatLeadDate — из lead.helpers
import {
    formatScheduleDatePart,
    getPointScheduleByIndex,
} from '../../customer-leads/model/lead-route.helpers';
// formatScheduleDatePart, getPointScheduleByIndex — из lead-route.helpers
import { getShortLocationLabel } from '../../../shared/helpers/data-grid.helpers';
// getShortLocationLabel — из data-grid.helpers

export const FORWARDER_LEADS_PER_PAGE = 10;

const EMPTY = '—';

/**
 * Возвращает значений placeholder.
 *
 * @returns {Array}
 */
function getPlaceholderValues() {
    return [
        i18n.t('common.empty.notSpecifiedN'),
        i18n.t('common.empty.notSpecifiedM'),
    ];
}

/**
 * Преобразует значения отображаемого вида.
 *
 * @param {*} value
 * @returns {*}
 */
function toDisplayValue(value) {
    const text = String(value ?? '').trim();

    if (!text || getPlaceholderValues().includes(text)) {
        return EMPTY;
    }

    return text;
}

/**
 * @param {object[]|null|undefined} leads
 * @returns {object[]}
 */
export function sortLeadsByCreatedAtDesc(leads) {
    if (!Array.isArray(leads)) {
        return [];
    }

    function toTimestamp(lead) {
        return toApiTimestamp(lead?.created_at);
    }

    return [...leads].sort((first, second) => {
        const firstTimestamp = toTimestamp(first);
        const secondTimestamp = toTimestamp(second);

        if (firstTimestamp === null && secondTimestamp === null) {
            return 0;
        }

        if (firstTimestamp === null) {
            return 1;
        }

        if (secondTimestamp === null) {
            return -1;
        }

        return secondTimestamp - firstTimestamp;
    });
}

/**
 * @param {object[]|null|undefined} forwarderLeads
 * @returns {object[]}
 */
export function mapForwarderLeads(forwarderLeads) {
    if (!Array.isArray(forwarderLeads)) {
        return [];
    }

    const mapped = forwarderLeads
        .filter(Boolean)
        .map((apiLead) => mapLeadFromApi(apiLead));

    return sortLeadsByCreatedAtDesc(mapped);
}

/**
 * @param {object[]|null|undefined} leads
 * @param {number} page
 * @param {number} [perPage]
 * @returns {object[]}
 */
export function getForwarderLeadsPage(
    leads,
    page,
    perPage = FORWARDER_LEADS_PER_PAGE,
) {
    if (!Array.isArray(leads)) {
        return [];
    }

    const startIndex = (page - 1) * perPage;

    return leads.slice(startIndex, startIndex + perPage);
}

/**
 * @param {number} total
 * @param {number} [perPage]
 * @returns {number}
 */
export function getForwarderLeadsPageCount(
    total,
    perPage = FORWARDER_LEADS_PER_PAGE,
) {
    return Math.max(1, Math.ceil(total / perPage));
}

/**
 * Преобразует number positive.
 *
 * @param {*} value
 * @returns {boolean}
 */
function toPositiveNumber(value) {
    const number = Number(value);

    return Number.isFinite(number) && number > 0 ? number : null;
}

/**
 * @param {object|null|undefined} response
 * @param {{ requestedPage: number, requestedPerPage?: number, itemsCount: number }} request
 * @returns {{ page: number, perPage: number, total: number|null, pageCount: number, isClientPaginated: boolean }}
 */
export function normalizeForwarderLeadsPagination(
    response,
    { requestedPage, requestedPerPage = FORWARDER_LEADS_PER_PAGE, itemsCount },
) {
    const page = toPositiveNumber(response?.page) ?? requestedPage;
    const serverPerPage = toPositiveNumber(response?.per_page);
    const total = toPositiveNumber(response?.count);

    if (itemsCount > requestedPerPage) {
        return {
            page: requestedPage,
            perPage: requestedPerPage,
            total: total ?? itemsCount,
            pageCount: getForwarderLeadsPageCount(itemsCount, requestedPerPage),
            isClientPaginated: true,
        };
    }

    const perPage = Math.min(requestedPerPage, serverPerPage ?? requestedPerPage);

    if (total) {
        return {
            page,
            perPage,
            total,
            pageCount: getForwarderLeadsPageCount(total, perPage),
            isClientPaginated: false,
        };
    }

    const hasFullPage = itemsCount > 0 && itemsCount >= requestedPerPage;

    return {
        page,
        perPage,
        total: null,
        pageCount: Math.max(1, hasFullPage ? page + 1 : page),
        isClientPaginated: false,
    };
}

/**
 * @param {object|null|undefined} lead
 * @returns {{ fromLabel: string, toLabel: string, fromTitle: string, toTitle: string }}
 */
export function getForwarderLeadRoute(lead) {
    const fromFull = normalizeLocationValue(lead?.from_location);
    const toFull = normalizeLocationValue(lead?.to_location);

    return {
        fromLabel: toDisplayValue(getShortLocationLabel(lead?.from_location, fromFull)),
        toLabel: toDisplayValue(getShortLocationLabel(lead?.to_location, toFull)),
        fromTitle: toDisplayValue(fromFull),
        toTitle: toDisplayValue(toFull),
    };
}

/**
 * @param {object|null|undefined} lead
 * @returns {{ createdAtLabel: string, startAtLabel: string, endAtLabel: string }}
 */
export function getForwarderLeadDates(lead) {
    const pointSchedules = Array.isArray(lead?.point_schedules)
        ? lead.point_schedules
        : [];

    const waypointsCount = Array.isArray(lead?.waypoints)
        ? lead.waypoints.length
        : 0;

    const startSchedule = getPointScheduleByIndex(pointSchedules, 0);
    const endSchedule = getPointScheduleByIndex(
        pointSchedules,
        waypointsCount + 1,
    );

    const startLabel =
        formatScheduleDatePart(lead?.raw?.start_at) ||
        formatScheduleDatePart(startSchedule?.start_at) ||
        formatScheduleDatePart(startSchedule?.end_at);

    const endLabel =
        formatScheduleDatePart(lead?.raw?.end_at) ||
        formatScheduleDatePart(endSchedule?.end_at) ||
        formatScheduleDatePart(endSchedule?.start_at);

    return {
        createdAtLabel: lead?.created_at
            ? toDisplayValue(formatLeadDate(lead.created_at))
            : EMPTY,
        startAtLabel: startLabel || EMPTY,
        endAtLabel: endLabel || EMPTY,
    };
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getForwarderLeadCargoLabel(lead) {
    const cargos = Array.isArray(lead?.cargos) ? lead.cargos : [];

    if (cargos.length === 0) {
        return EMPTY;
    }

    const names = cargos
        .map((cargo) => toDisplayValue(cargo?.name || cargo?.type))
        .filter((name) => name !== EMPTY);

    if (names.length === 0) {
        return EMPTY;
    }

    const totalWeight = cargos.reduce(
        (sum, cargo) =>
            typeof cargo?.weight_kg === 'number' ? sum + cargo.weight_kg : sum,
        0,
    );

    const namesLabel = names.join(', ');

    return totalWeight > 0
        ? i18n.t('common.units.cargoSummary', {
              cargoCount: namesLabel,
              weight: totalWeight,
          })
        : namesLabel;
}

export const FORWARDER_LEAD_EMPTY_VALUE = EMPTY;
