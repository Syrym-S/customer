import { getTaxationRegimeMock } from '../model/kgd-taxation.mock';
// getTaxationRegimeMock — мок-данные для режима без бэкенда

export async function fetchTaxationRegimeMock(role, entityId) {
   if (!entityId) {
      return { data: null };
   }

   return { data: getTaxationRegimeMock(role, entityId) };
}
