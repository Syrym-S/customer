import { TENDER_STATUS_LABEL_KEYS } from './tender.helpers';

export const TENDERS_STATUS_PARAM = 'status';

export const ALL_TENDER_STATUSES_VALUE = 'all';

const tenderStatusValues = Object.keys(TENDER_STATUS_LABEL_KEYS);

function normalizeStatus(value) {
   const status = String(value ?? '')
      .trim()
      .toLowerCase();

   return tenderStatusValues.includes(status)
      ? status
      : ALL_TENDER_STATUSES_VALUE;
}

export function parseTendersUrlParams(searchParams) {
   return {
      status: normalizeStatus(searchParams?.get(TENDERS_STATUS_PARAM)),
   };
}

export function buildTendersPath({ status } = {}) {
   const normalizedStatus = normalizeStatus(status);

   if (normalizedStatus === ALL_TENDER_STATUSES_VALUE) {
      return '/customer/tenders';
   }

   return `/customer/tenders?${new URLSearchParams({
      [TENDERS_STATUS_PARAM]: normalizedStatus,
   }).toString()}`;
}
