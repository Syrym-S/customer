import { leadsScopes } from './leads-scope.constants';
// leadsScopes — из leads-scope.constants
import {
   LEAD_STATUS_LABEL_KEYS,
   isArchivedLeadStatus,
} from './lead.helpers';
// LEAD_STATUS_LABEL_KEYS, isArchivedLeadStatus — из lead.helpers

export const LEADS_SCOPE_PARAM = 'scope';
export const LEADS_STATUS_PARAM = 'status';

export const LEADS_DEFAULT_SCOPE = leadsScopes.ALL;

const leadsScopeValues = Object.values(leadsScopes);
const leadStatusValues = Object.keys(LEAD_STATUS_LABEL_KEYS);

/**
 * Приводит к единому виду значения.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeValue(value) {
   return String(value ?? '')
      .trim()
      .toLowerCase();
}

/**
 * Приводит к единому виду области хранения.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeScope(value) {
   const scope = normalizeValue(value);

   return leadsScopeValues.includes(scope) ? scope : LEADS_DEFAULT_SCOPE;
}

/**
 * Приводит к единому виду статуса.
 *
 * @param {*} value
 * @param {*} scope
 * @returns {*}
 */
function normalizeStatus(value, scope) {
   const status = normalizeValue(value);

   if (!leadStatusValues.includes(status)) {
      return '';
   }

   if (scope === leadsScopes.ACTIVE && isArchivedLeadStatus(status)) {
      return '';
   }

   return status;
}

/**
 * @param {URLSearchParams} searchParams
 * @returns {{ scope: string, status: string }}
 */
export function parseLeadsUrlParams(searchParams) {
   const scope = normalizeScope(searchParams?.get(LEADS_SCOPE_PARAM));

   return {
      scope,
      status: normalizeStatus(searchParams?.get(LEADS_STATUS_PARAM), scope),
   };
}

/**
 * @param {{ scope?: string, status?: string }} [params]
 * @returns {string}
 */
export function buildLeadsPath({ scope, status } = {}) {
   const normalizedScope = normalizeScope(scope);
   const normalizedStatus = normalizeStatus(status, normalizedScope);

   const params = new URLSearchParams({ [LEADS_SCOPE_PARAM]: normalizedScope });

   if (normalizedStatus) {
      params.set(LEADS_STATUS_PARAM, normalizedStatus);
   }

   return `/customer?${params.toString()}`;
}
