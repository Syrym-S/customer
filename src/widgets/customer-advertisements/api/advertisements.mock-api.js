import {
   addMockAdvertisement,
   addMockAdvertisementLead,
   buildMockAdvertisementFromLead,
   closeMockAdvertisement,
   mockAdvertisementLeads,
   mockAdvertisements,
   removeMockAdvertisement,
   updateMockAdvertisementLead,
} from '../model/advertisements.mock';
// addMockAdvertisement, addMockAdvertisementLead, buildMockAdvertisementFromLead,
//    closeMockAdvertisement, mockAdvertisementLeads, mockAdvertisements,
//    removeMockAdvertisement, updateMockAdvertisementLead — мок-данные для режима без
//    бэкенда

const MOCK_DELAY_MS = 350;

/**
 * Вспомогательная функция: delay.
 *
 * @param {number} [ms]
 * @returns {*}
 */
function delay(ms = MOCK_DELAY_MS) {
   return new Promise((resolve) => {
      setTimeout(resolve, ms);
   });
}

/**
 * Возвращает ids заказа advertised.
 *
 * @returns {*}
 */
function getAdvertisedLeadIds() {
   return new Set(
      mockAdvertisements
         .map((advertisement) => advertisement.lead?.id)
         .filter(Boolean),
   );
}

/**
 * Вспомогательная функция: запроса matches.
 *
 * @param {*} lead
 * @param {string} query
 * @returns {boolean|Array}
 */
function matchesQuery(lead, query) {
   if (!query) {
      return true;
   }

   return [
      String(lead.num ?? ''),
      lead.from_location,
      lead.to_location,
      lead.cargos?.[0]?.name,
   ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
}

/**
 * @param {{ page?: number, perPage?: number }} [pagination]
 * @returns {Promise<object>}
 */
export async function fetchAdvertisementsMock({ page = 1, perPage = 10 } = {}) {
   await delay();

   const start = (page - 1) * perPage;

   return {
      results: mockAdvertisements.slice(start, start + perPage),
      page,
      per_page: perPage,
      count: mockAdvertisements.length,
   };
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object|null>}
 */
export async function fetchAdvertisementMock(advertisementId) {
   await delay(200);

   const advertisement = mockAdvertisements.find(
      (item) => item.id === advertisementId,
   );

   if (!advertisement) {
      throw new Error('Advertisement not found');
   }

   return advertisement;
}

/**
 * @param {{ q?: string, perPage?: number }} [params]
 * @returns {Promise<object[]>}
 */
export async function searchAdvertisementLeadsMock({ q = '', perPage = 20 } = {}) {
   await delay(250);

   const query = String(q ?? '')
      .trim()
      .toLowerCase();

   const advertisedLeadIds = getAdvertisedLeadIds();

   return mockAdvertisementLeads
      .filter((lead) => !advertisedLeadIds.has(lead.id))
      .filter((lead) => matchesQuery(lead, query))
      .slice(0, perPage);
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object|null>}
 */
export async function closeAdvertisementMock(advertisementId) {
   await delay();

   const advertisement = closeMockAdvertisement(advertisementId);

   if (!advertisement) {
      throw new Error('Advertisement not found');
   }

   return advertisement;
}

/**
 * @param {{ advertisementId: string|number, leadId: string|number }} input
 * @returns {Promise<object|null>}
 */
export async function updateAdvertisementMock({ advertisementId, leadId }) {
   await delay();

   const advertisement = updateMockAdvertisementLead(advertisementId, leadId);

   if (!advertisement) {
      throw new Error('Advertisement not found');
   }

   return advertisement;
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object|null>}
 */
export async function deleteAdvertisementMock(advertisementId) {
   await delay();

   return removeMockAdvertisement(advertisementId);
}

/**
 * @param {{ leadId: string|number, lead?: object }} input
 * @returns {Promise<object>}
 */
export async function createAdvertisementMock({ leadId, lead }) {
   await delay();

   const knownLead = mockAdvertisementLeads.find((item) => item.id === leadId);

   if (!knownLead && lead) {
      addMockAdvertisementLead(lead);
   }

   return addMockAdvertisement(
      buildMockAdvertisementFromLead(knownLead || lead),
   );
}
