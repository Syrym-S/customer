import i18n from '../../../shared/i18n';

import {
   PARTNER_CONTRACT_MIN_COUNTERPARTIES,
   validatePartnerContractFile,
} from './partner-contracts.helpers';

export function getCounterpartyId(counterparty) {
   return counterparty?.id ?? counterparty?.account_id ?? '';
}

export function getCounterpartyName(counterparty) {
   return counterparty?.company_name || counterparty?.name || '';
}

export function getCounterpartyBin(counterparty) {
   return counterparty?.company_bin || counterparty?.bin || '';
}

export function getCounterpartyLabel(counterparty) {
   const name = getCounterpartyName(counterparty) || i18n.t('common.empty.noName');
   const bin = getCounterpartyBin(counterparty);

   return bin ? `${name} · ${i18n.t('common.fields.bin')} ${bin}` : name;
}

export function validatePartnerContractDraft({ counterparties, file }) {
   if ((counterparties?.length ?? 0) < PARTNER_CONTRACT_MIN_COUNTERPARTIES) {
      return i18n.t('partnerContracts.counterparties.required');
   }

   return validatePartnerContractFile(file);
}
