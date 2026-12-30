import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import {
   PARTNER_CONTRACT_MIN_COUNTERPARTIES,
   PARTNER_CONTRACT_TITLE_MAX_LENGTH,
   validatePartnerContractFile,
} from './partner-contracts.helpers';
// PARTNER_CONTRACT_MIN_COUNTERPARTIES, PARTNER_CONTRACT_TITLE_MAX_LENGTH,
//    validatePartnerContractFile — из partner-contracts.helpers

/**
 * @param {object|null|undefined} counterparty
 * @returns {string}
 */
export function getCounterpartyId(counterparty) {
   return counterparty?.id ?? counterparty?.account_id ?? '';
}

/**
 * @param {object|null|undefined} counterparty
 * @returns {string}
 */
export function getCounterpartyName(counterparty) {
   return counterparty?.company_name || '';
}

/**
 * @param {object|null|undefined} counterparty
 * @returns {string}
 */
export function getCounterpartyBin(counterparty) {
   return counterparty?.company_bin || '';
}

/**
 * @param {object|null|undefined} counterparty
 * @returns {string}
 */
export function getCounterpartyLabel(counterparty) {
   const name = getCounterpartyName(counterparty) || i18n.t('common.empty.noName');
   const bin = getCounterpartyBin(counterparty);

   return bin ? `${name} · ${i18n.t('common.fields.bin')} ${bin}` : name;
}

/**
 * @param {string|null|undefined} title
 * @returns {string}
 */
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

/**
 * @param {{ title?: string, counterparties?: object[], file?: File|null }} draft
 * @returns {string}
 */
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
