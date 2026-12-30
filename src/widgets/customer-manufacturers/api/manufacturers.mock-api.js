import { MANUFACTURER_REQUEST_DIRECTIONS } from '../model/manufacturers.helpers';
// MANUFACTURER_REQUEST_DIRECTIONS — из manufacturers.helpers
import { mockManufacturerRequests } from '../model/manufacturer-requests.mock';
// mockManufacturerRequests — мок-данные для режима без бэкенда
import {
   mockCustomerManufacturerLinks,
   mockLeadManufacturerLinks,
   mockManufacturersCatalog,
} from '../model/manufacturers.mock';
// mockCustomerManufacturerLinks, mockLeadManufacturerLinks, mockManufacturersCatalog —
//    мок-данные для режима без бэкенда

/**
 * Ищет catalog in.
 *
 * @param {string|number} manufacturerId
 * @returns {*}
 */
function findInCatalog(manufacturerId) {
   return (
      mockManufacturersCatalog.find(
         (manufacturer) => manufacturer.id === manufacturerId,
      ) || null
   );
}

/**
 * @param {string|number} leadId
 * @returns {object|null}
 */
export function getMockLeadManufacturer(leadId) {
   const manufacturerId = mockLeadManufacturerLinks.get(leadId);

   if (!manufacturerId) {
      return null;
   }

   return findInCatalog(manufacturerId);
}

/**
 * @param {string} query
 * @returns {Promise<object>}
 */
export async function searchManufacturersMock(query) {
   const normalizedQuery = String(query ?? '').trim().toLowerCase();

   if (!normalizedQuery) {
      return { items: [] };
   }

   return {
      items: mockManufacturersCatalog.filter((manufacturer) =>
         [manufacturer.company_name, manufacturer.company_bin].some((field) =>
            String(field).toLowerCase().includes(normalizedQuery),
         ),
      ),
   };
}

/**
 * @returns {Promise<object>}
 */
export async function fetchMyManufacturersMock() {
   const items = [];

   mockCustomerManufacturerLinks.forEach((linkedAt, manufacturerId) => {
      const manufacturer = findInCatalog(manufacturerId);

      if (manufacturer) {
         items.push({ ...manufacturer, linked_at: linkedAt });
      }
   });

   return { items };
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function attachManufacturerMock(manufacturerId) {
   if (!findInCatalog(manufacturerId)) {
      throw new Error('Manufacturer not found');
   }

   mockManufacturerRequests.set(manufacturerId, {
      direction: MANUFACTURER_REQUEST_DIRECTIONS.OUTGOING,
      linkedAt: new Date().toISOString(),
   });

   return { message: 'Manufacturer attached' };
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function detachManufacturerMock(manufacturerId) {
   const hadRequest = mockManufacturerRequests.delete(manufacturerId);

   if (!mockCustomerManufacturerLinks.delete(manufacturerId) && !hadRequest) {
      throw new Error('Link not found');
   }

   mockLeadManufacturerLinks.forEach((linkedManufacturerId, leadId) => {
      if (linkedManufacturerId === manufacturerId) {
         mockLeadManufacturerLinks.delete(leadId);
      }
   });

   return { message: 'Manufacturer detached' };
}

/**
 * @param {string|number} leadId
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function attachManufacturerToLeadMock(leadId, manufacturerId) {
   if (!mockCustomerManufacturerLinks.has(manufacturerId)) {
      throw new Error('Производитель не привязан к заказчику');
   }

   mockLeadManufacturerLinks.set(leadId, manufacturerId);

   return { message: 'Manufacturer attached to lead' };
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function detachManufacturerFromLeadMock(leadId) {
   if (!mockLeadManufacturerLinks.delete(leadId)) {
      throw new Error('Manufacturer not found');
   }

   return { message: 'Manufacturer detached from lead' };
}

/**
 * @returns {Promise<object>}
 */
export async function fetchManufacturerRequestsMock() {
   const items = [];

   mockManufacturerRequests.forEach(({ direction, linkedAt }, manufacturerId) => {
      const manufacturer = findInCatalog(manufacturerId);

      if (manufacturer) {
         items.push({ ...manufacturer, linked_at: linkedAt, direction });
      }
   });

   return { items };
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function approveManufacturerRequestMock(manufacturerId) {
   const request = mockManufacturerRequests.get(manufacturerId);

   if (request?.direction !== MANUFACTURER_REQUEST_DIRECTIONS.INCOMING) {
      throw new Error('Request not found');
   }

   mockManufacturerRequests.delete(manufacturerId);
   mockCustomerManufacturerLinks.set(manufacturerId, new Date().toISOString());

   return { message: 'Request approved' };
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function rejectManufacturerRequestMock(manufacturerId) {
   const request = mockManufacturerRequests.get(manufacturerId);

   if (request?.direction !== MANUFACTURER_REQUEST_DIRECTIONS.INCOMING) {
      throw new Error('Request not found');
   }

   mockManufacturerRequests.delete(manufacturerId);

   return { message: 'Request rejected' };
}
