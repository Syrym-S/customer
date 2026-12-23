import i18n from '../../../shared/i18n';

import {
   PARTNER_CONTRACT_MIN_COUNTERPARTIES,
   PARTNER_CONTRACT_TITLE_MAX_LENGTH,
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

export function validatePartnerContractTitle(title) {
   const normalizedTitle = String(title ?? '').trim();

   if (!normalizedTitle) {
      return i18n.t('partnerContracts.create.titleRequired');
   }

   if (normalizedTitle.length > PARTNER_CONTRACT_TITLE_MAX_LENGTH) {
      return i18n.t('partnerContracts.create.titleTooLong', {
         count: PARTNER_CONTRACT_TITLE_MAX_LENGTH,
      });
   }

   return '';
}

export function validatePartnerContractDraft({ title, counterparties, file }) {
   const titleError = validatePartnerContractTitle(title);

   if (titleError) {
      return titleError;
   }

   if ((counterparties?.length ?? 0) < PARTNER_CONTRACT_MIN_COUNTERPARTIES) {
      return i18n.t('partnerContracts.counterparties.required');
   }

   return validatePartnerContractFile(file);
}
