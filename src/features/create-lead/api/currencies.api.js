import { apiClient } from "../../../shared/api/api-client";
// apiClient — из api-client

/**
 * Возвращает ответа API from валют.
 *
 * @param {*} response
 * @returns {*}
 */
function getCurrenciesFromResponse(response) {
   const data = response?.data ?? response;

   if (Array.isArray(data)) {
      return data;
   }

   if (Array.isArray(data?.results)) {
      return data.results;
   }

   if (Array.isArray(data?.data?.results)) {
      return data.data.results;
   }

   if (Array.isArray(data?.data)) {
      return data.data;
   }

   return [];
}

/**
 * @param {object|string|null|undefined} currency
 * @returns {object|null}
 */
export function normalizeCurrencyOption(currency) {
   if (!currency) {
      return null;
   }

   if (typeof currency === 'string') {
      return {
         code: currency,
         fullname: currency,
         rate: null,
         quant: null,
         raw: currency,
      };
   }

   const code = String(currency.code || currency.value || '').trim();

   if (!code) {
      return null;
   }

   return {
      code,
      fullname: currency.fullname || currency.name || currency.title || code,
      rate: currency.rate ?? null,
      quant: currency.quant ?? null,
      raw: currency,
   };
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeCurrenciesResponse(response) {
   return getCurrenciesFromResponse(response)
      .map(normalizeCurrencyOption)
      .filter(Boolean);
}

/**
 * @returns {Promise<object[]>}
 */
export async function fetchCustomerCurrenciesApi() {
   const response = await apiClient.get('/customer/v1/currencies');

   return normalizeCurrenciesResponse(response);
}

/**
 * @param {string} search
 * @returns {Promise<object[]>}
 */
export async function searchCustomerCurrenciesApi(search) {
   const response = await apiClient.get('/customer/v1/currencies/search', {
      params: {
         search,
      },
   });

   return normalizeCurrenciesResponse(response);
}