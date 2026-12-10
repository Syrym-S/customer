import { apiClient } from '../../../shared/api/api-client';
import { leadsScopes } from '../model/leads-scope.constants';

// `/leads` serves the active orders only; `/leads/total` serves every order,
// finished and cancelled ones included. Each has its own search variant.
const leadsEndpointsByScope = {
   [leadsScopes.ACTIVE]: {
      list: '/customer/v1/leads',
      search: '/customer/v1/leads/search',
   },
   [leadsScopes.ALL]: {
      list: '/customer/v1/leads/total',
      search: '/customer/v1/leads/total/search',
   },
};

export async function fetchCustomerLeadsApi({
   page = 1,
   perPage = 4,
   status,
   search,
   num,
   dateFrom,
   dateTo,
   isDraft,
   manufacturerId,
   scope = leadsScopes.ACTIVE,
} = {}) {
   const params = {
      page,
      per_page: perPage,
   };

   const normalizedStatuses = (Array.isArray(status) ? status : [status])
      .map((value) => String(value ?? '').trim())
      .filter(Boolean);

   if (normalizedStatuses.length > 0) {
      params.status = normalizedStatuses;
   }

   if (isDraft) {
      params.is_draft = 1;
   }

   const normalizedManufacturerId = String(manufacturerId ?? '').trim();

   if (normalizedManufacturerId) {
      params.manufacturer_id = normalizedManufacturerId;
   }

   const normalizedSearch = String(search ?? '').trim();

   if (normalizedSearch) {
      params.q = normalizedSearch;
   }

   const normalizedNum = String(num ?? '').trim();

   if (normalizedNum) {
      params.num = normalizedNum;
   }

   const normalizedDateFrom = String(dateFrom ?? '').trim();

   if (normalizedDateFrom) {
      params.date_from = normalizedDateFrom;
   }

   const normalizedDateTo = String(dateTo ?? '').trim();

   if (normalizedDateTo) {
      params.date_to = normalizedDateTo;
   }

   const endpoints =
      leadsEndpointsByScope[scope] ?? leadsEndpointsByScope[leadsScopes.ACTIVE];

   const hasSearchParams = Boolean(
      normalizedSearch ||
         normalizedNum ||
         normalizedDateFrom ||
         normalizedDateTo,
   );

   const endpoint = hasSearchParams ? endpoints.search : endpoints.list;

   const response = await apiClient.get(endpoint, { params });

   return response.data;
}

export async function fetchCustomerLeadByIdApi(leadId) {
   const response = await apiClient.get(`/customer/v1/leads/${leadId}`);

   return response.data;
}

export async function updateCustomerLeadApi(leadId, payload) {
   const response = await apiClient.post(
      `/customer/v1/leads/${leadId}/update`,
      payload,
   );

   return response.data;
}

export async function deleteLeadCargoApi(leadId, cargoIndex) {
   const response = await apiClient.delete(
      `/customer/v1/lead/${leadId}/cargos/${cargoIndex}`,
   );

   return response.data;
}

// Response shape: { token, url, expires_at } — `url` is the full,
// ready-to-share link (already includes the token), and `expires_at` is
// a "YYYY-MM-DD HH:mm:ss" timestamp.
export async function getLeadShareLinkApi(leadId) {
   const response = await apiClient.post(`/customer/v1/lead/${leadId}/share`);

   return response.data;
}

export async function publishLeadApi(leadId) {
   const response = await apiClient.post(`/customer/v1/lead/${leadId}/publish`);

   return response.data;
}

export async function deleteLeadApi(leadId) {
   const response = await apiClient.delete(`/customer/v1/lead/${leadId}`);

   return response.data;
}

export async function exportLeadsReportApi({ dateFrom, dateTo }) {
   const response = await apiClient.get('/customer/v1/reports/leads/export', {
      params: {
         date_from: dateFrom,
         date_to: dateTo,
      },
      responseType: 'blob',
   });

   return {
      blob: response.data,
      contentDisposition: response.headers?.['content-disposition'] ?? null,
   };
}