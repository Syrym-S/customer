import { apiClient } from './api-client';

export async function logoutApi() {
   const response = await apiClient.post('/auth/v1/logout', null, {
      skipContractGate: true,
      skipUserAgreementGate: true,
   });

   return response.data;
}
