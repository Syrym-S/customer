import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

export const PARTNER_CONTRACT_FILE_MAX_SIZE_MB = 30;

export const PARTNER_CONTRACT_FILE_MAX_SIZE_BYTES =
   PARTNER_CONTRACT_FILE_MAX_SIZE_MB * 1024 * 1024;

export const PARTNER_CONTRACT_FILE_MIME = 'application/pdf';

export const PARTNER_CONTRACT_FILE_ACCEPT = '.pdf,application/pdf';

export const PARTNER_CONTRACT_MIN_COUNTERPARTIES = 1;

export const PARTNER_CONTRACT_MAX_COUNTERPARTIES = 1;

export const PARTNER_CONTRACT_ACTION = {
   ACCEPT: 'accept',
   DENY: 'deny',
   RESEND: 'resend',
   LEAVE: 'leave',
};

export const PARTNER_CONTRACT_STATUS = {
   PENDING: 'pending',
   ACTIVE: 'active',
   DENIED: 'denied',
   INACTIVE: 'inactive',
};

export const PARTICIPANT_STATUS = {
   PENDING: 'pending',
   ACCEPTED: 'accepted',
   DENIED: 'denied',
   SIGNED: 'signed',
};

const CONTRACT_STATUS_META = {
   [PARTNER_CONTRACT_STATUS.PENDING]: {
      labelKey: 'partnerContracts.status.pending',
      color: 'warning',
   },
   [PARTNER_CONTRACT_STATUS.ACTIVE]: {
      labelKey: 'partnerContracts.status.active',
      color: 'success',
   },
   [PARTNER_CONTRACT_STATUS.DENIED]: {
      labelKey: 'partnerContracts.status.denied',
      color: 'error',
   },
   [PARTNER_CONTRACT_STATUS.INACTIVE]: {
      labelKey: 'partnerContracts.status.inactive',
      color: 'default',
   },
};

const PARTICIPANT_STATUS_META = {
   [PARTICIPANT_STATUS.PENDING]: {
      labelKey: 'partnerContracts.participantStatus.pending',
      color: 'warning',
   },
   [PARTICIPANT_STATUS.ACCEPTED]: {
      labelKey: 'partnerContracts.participantStatus.accepted',
      color: 'success',
   },
   [PARTICIPANT_STATUS.DENIED]: {
      labelKey: 'partnerContracts.participantStatus.denied',
      color: 'error',
   },
   [PARTICIPANT_STATUS.SIGNED]: {
      labelKey: 'partnerContracts.participantStatus.signed',
      color: 'success',
   },
};

const SIGNABLE_PARTICIPANT_STATUS_LABEL_KEYS = {
   [PARTICIPANT_STATUS.PENDING]: 'partnerContracts.sign.awaiting',
};

const PARTICIPANT_ROLE_LABEL_KEYS = {
   customer: 'partnerContracts.participants.roleCustomer',
   forwarder: 'partnerContracts.participants.roleForwarder',
};

/**
 * @param {object|null|undefined} contract
 * @param {string|number} [fallbackId]
 * @returns {string|number}
 */
export function getPartnerContractId(contract, fallbackId = '') {
   return contract?.id ?? contract?._id ?? fallbackId ?? '';
}

/**
 * @param {object|null|undefined} participant
 * @param {number} [index]
 * @returns {string|number}
 */
export function getParticipantId(participant, index = 0) {
   return participant?.id ?? participant?.account_id ?? `participant-${index}`;
}

/**
 * @param {object|null|undefined} response
 * @returns {object|null}
 */
export function unwrapPartnerContract(response) {
   if (!response) {
      return null;
   }

   return response.data ?? response;
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizePartnerContractsResponse(response) {
   if (Array.isArray(response)) {
      return response;
   }

   return Array.isArray(response?.results) ? response.results : [];
}

/**
 * @param {object|null|undefined} response
 * @param {number} [fallback]
 * @returns {number}
 */
export function getPartnerContractsTotal(response, fallback = 0) {
   const count = Number(response?.count);

   return Number.isFinite(count) ? count : fallback;
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeCounterpartiesResponse(response) {
   if (Array.isArray(response)) {
      return response;
   }

   return Array.isArray(response?.results) ? response.results : [];
}

export const PARTNER_CONTRACT_TITLE_MAX_LENGTH = 255;

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractName(contract) {
   return contract?.name || i18n.t('common.empty.noName');
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractTitle(contract) {
   const title = String(contract?.title ?? '').trim();

   return title || getPartnerContractName(contract);
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractFileName(contract) {
   const name = getPartnerContractName(contract);

   return name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`;
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function isPartnerContractActive(contract) {
   return contract?.is_active !== false;
}

/**
 * @param {object|null|undefined} contract
 * @returns {object[]}
 */
export function getParticipants(contract) {
   const participants = contract?.participants;

   return Array.isArray(participants) ? participants : [];
}

/**
 * @param {object|null|undefined} participant
 * @returns {boolean}
 */
export function isParticipantMe(participant) {
   return Boolean(participant?.is_me);
}

/**
 * @param {object|null|undefined} participant
 * @returns {boolean}
 */
export function isParticipantOwner(participant) {
   return Boolean(participant?.owner);
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantStatusKey(participant) {
   const status = participant?.status;

   if (status && PARTICIPANT_STATUS_META[status]) {
      return status;
   }

   return PARTICIPANT_STATUS.PENDING;
}

/**
 * @param {object|null|undefined} participant
 * @param {{ signable?: boolean }} [options]
 * @returns {string}
 */
export function getParticipantStatusLabel(participant, { signable = false } = {}) {
   const statusKey = getParticipantStatusKey(participant);

   if (signable && SIGNABLE_PARTICIPANT_STATUS_LABEL_KEYS[statusKey]) {
      return i18n.t(SIGNABLE_PARTICIPANT_STATUS_LABEL_KEYS[statusKey]);
   }

   return i18n.t(PARTICIPANT_STATUS_META[statusKey].labelKey);
}

/**
 * @param {object|null|undefined} participant
 * @returns {boolean}
 */
export function isParticipantSigned(participant) {
   return getParticipantStatusKey(participant) === PARTICIPANT_STATUS.SIGNED;
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function isPartnerContractSignable(contract) {
   return Boolean(contract?.is_signable);
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractSignUrl(contract) {
   const signUrl = contract?.sign_url;

   return typeof signUrl === 'string' ? signUrl.trim() : '';
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantStatusColor(participant) {
   return PARTICIPANT_STATUS_META[getParticipantStatusKey(participant)].color;
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractStatusKey(contract) {
   const status = contract?.status;

   if (status && CONTRACT_STATUS_META[status]) {
      return status;
   }

   if (!isPartnerContractActive(contract)) {
      return PARTNER_CONTRACT_STATUS.INACTIVE;
   }

   const statuses = getParticipants(contract).map(getParticipantStatusKey);

   if (statuses.includes(PARTICIPANT_STATUS.DENIED)) {
      return PARTNER_CONTRACT_STATUS.DENIED;
   }

   const completedStatus = isPartnerContractSignable(contract)
      ? PARTICIPANT_STATUS.SIGNED
      : PARTICIPANT_STATUS.ACCEPTED;

   if (statuses.length > 0 && statuses.every((item) => item === completedStatus)) {
      return PARTNER_CONTRACT_STATUS.ACTIVE;
   }

   return PARTNER_CONTRACT_STATUS.PENDING;
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractStatusLabel(contract) {
   return i18n.t(CONTRACT_STATUS_META[getPartnerContractStatusKey(contract)].labelKey);
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractStatusColor(contract) {
   return CONTRACT_STATUS_META[getPartnerContractStatusKey(contract)].color;
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantRoleLabel(participant) {
   const roleKey = PARTICIPANT_ROLE_LABEL_KEYS[participant?.role];

   if (roleKey) {
      return i18n.t(roleKey);
   }

   return i18n.t('partnerContracts.participants.roleOther');
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantName(participant) {
   return participant?.company_name || i18n.t('common.empty.noName');
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantBin(participant) {
   return participant?.company_bin || '';
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantFio(participant) {
   return participant?.person_fio || '';
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantPhone(participant) {
   return participant?.person_phone || '';
}

/**
 * @param {object|null|undefined} participant
 * @returns {string}
 */
export function getParticipantAddress(participant) {
   return participant?.company_address || '';
}

/**
 * @param {object|null|undefined} contract
 * @returns {object|null}
 */
export function getCurrentParticipant(contract) {
   return getParticipants(contract).find(isParticipantMe) ?? null;
}

/**
 * @param {object|null|undefined} contract
 * @returns {object[]}
 */
export function getOtherParticipants(contract) {
   return getParticipants(contract).filter(
      (participant) => !isParticipantMe(participant),
   );
}

/**
 * @param {object|null|undefined} contract
 * @returns {string}
 */
export function getPartnerContractFullName(contract) {
   const title = getPartnerContractTitle(contract);

   const counterpartyNames = getOtherParticipants(contract)
      .map(getParticipantName)
      .filter(Boolean);

   if (counterpartyNames.length === 0) {
      return title;
   }

   return i18n.t('partnerContracts.card.fullName', {
      title,
      counterparty: counterpartyNames.join(', '),
   });
}

/**
 * @param {object|null|undefined} contract
 * @returns {object[]}
 */
export function getOrderedParticipants(contract) {
   const currentParticipant = getCurrentParticipant(contract);

   if (!currentParticipant) {
      return getParticipants(contract);
   }

   return [currentParticipant, ...getOtherParticipants(contract)];
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function canRespondToPartnerContract(contract) {
   const currentParticipant = getCurrentParticipant(contract);

   if (!currentParticipant || !isPartnerContractActive(contract)) {
      return false;
   }

   if (isPartnerContractSignable(contract)) {
      return false;
   }

   if (isParticipantOwner(currentParticipant)) {
      return false;
   }

   return getParticipantStatusKey(currentParticipant) === PARTICIPANT_STATUS.PENDING;
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function canSignPartnerContract(contract) {
   return (
      Boolean(getCurrentParticipant(contract)) &&
      isPartnerContractActive(contract) &&
      isPartnerContractSignable(contract)
   );
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function canResendPartnerContract(contract) {
   const currentParticipant = getCurrentParticipant(contract);

   if (!currentParticipant || !isPartnerContractActive(contract)) {
      return false;
   }

   if (!isParticipantOwner(currentParticipant)) {
      return false;
   }

   const statusKey = getPartnerContractStatusKey(contract);

   return (
      statusKey === PARTNER_CONTRACT_STATUS.PENDING ||
      statusKey === PARTNER_CONTRACT_STATUS.DENIED
   );
}

/**
 * @param {object|null|undefined} contract
 * @returns {boolean}
 */
export function canLeavePartnerContract(contract) {
   return Boolean(getCurrentParticipant(contract)) && isPartnerContractActive(contract);
}

/**
 * @param {Date|number|string|object|null|undefined} value
 * @returns {string}
 */
export function formatDateTime(value) {
   return formatApiDateTime(value, i18n.t('common.empty.dateNotSpecified'));
}

/**
 * @param {number|null|undefined} size
 * @returns {string}
 */
export function formatFileSize(size) {
   if (!size && size !== 0) {
      return '';
   }

   if (size < 1024) {
      return i18n.t('common.units.bytes', { value: size });
   }

   if (size < 1024 * 1024) {
      return i18n.t('common.units.kilobytes', { value: (size / 1024).toFixed(0) });
   }

   return i18n.t('common.units.megabytes', {
      value: (size / 1024 / 1024).toFixed(1),
   });
}

/**
 * @param {File|null|undefined} file
 * @returns {boolean}
 */
export function isPdfFile(file) {
   const type = file?.type || '';
   const name = String(file?.name || '').toLowerCase();

   return type === PARTNER_CONTRACT_FILE_MIME || name.endsWith('.pdf');
}

/**
 * @param {File|null|undefined} file
 * @returns {string}
 */
export function validatePartnerContractFile(file) {
   if (!file) {
      return i18n.t('partnerContracts.upload.fileRequired');
   }

   if (!isPdfFile(file)) {
      return i18n.t('partnerContracts.upload.pdfOnly');
   }

   if (file.size > PARTNER_CONTRACT_FILE_MAX_SIZE_BYTES) {
      return i18n.t('partnerContracts.upload.maxSize', {
         size: PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
      });
   }

   return '';
}
