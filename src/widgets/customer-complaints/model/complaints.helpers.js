import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { parseApiDate } from '../../../shared/helpers/date.helpers';
// parseApiDate — из date.helpers

const STATE_STATUS_MAP = {
   new: 'pending',
   pending: 'pending',
   in_work: 'in_progress',
   completed: 'completed',
   rejected: 'rejected',
};

export const COMPLAINT_REQUEST_MAX_LENGTH = 1000;

export const COMPLAINT_WINDOW_DAYS = 30;

/**
 * @param {Date|number|string|object|null|undefined} value
 * @param {number} [days]
 * @returns {boolean}
 */
export function isWithinLastDays(value, days = COMPLAINT_WINDOW_DAYS) {
   const date = parseApiDate(value);

   if (!date) {
      return false;
   }

   const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

   return date.getTime() >= cutoff;
}

const STATUS_META = {
   completed: { labelKey: 'enums.complaintStatus.resolved', color: 'success.main' },
   rejected: { labelKey: 'enums.complaintStatus.rejected', color: 'error.main' },
   pending: { labelKey: 'enums.complaintStatus.pending_review', color: 'warning.main' },
   in_progress: { labelKey: 'enums.complaintStatus.in_progress', color: 'info.main' },
};

// final_status is authoritative; acceptance_at (without a final_status yet)
// distinguishes "picked up by admin" from "just submitted", and response
// presence is only ever a secondary hint shown alongside the status, never
// used to override it — a response could in theory exist before
// final_status is set (e.g. a clarifying reply), so it can't be trusted
// alone to mean "resolved".
/**
 * @param {object|null|undefined} complaint
 * @returns {string}
 */
export function getComplaintStatusKey(complaint) {
   if (complaint?.final_status === 'completed') {
      return 'completed';
   }

   if (complaint?.final_status === 'rejected') {
      return 'rejected';
   }

   if (complaint?.state && STATE_STATUS_MAP[complaint.state]) {
      return STATE_STATUS_MAP[complaint.state];
   }

   if (complaint?.acceptance_at) {
      return 'in_progress';
   }

   return 'pending';
}

/**
 * @param {object|null|undefined} complaint
 * @returns {string}
 */
export function getComplaintStatusLabel(complaint) {
   return i18n.t(STATUS_META[getComplaintStatusKey(complaint)].labelKey);
}

/**
 * @param {object|null|undefined} complaint
 * @returns {string}
 */
export function getComplaintStatusColor(complaint) {
   return STATUS_META[getComplaintStatusKey(complaint)].color;
}

/**
 * @param {object|null|undefined} complaint
 * @returns {string}
 */
export function getComplaintResponseLabel(complaint) {
   if (complaint?.final_status === 'rejected') {
      return i18n.t("enums.complaintStatus.rejectedN");
   }

   return complaint?.response ? i18n.t("enums.complaintStatus.answered") : i18n.t("enums.complaintStatus.pending_answer");
}

// The backend embeds full target details directly on the complaint (and on
// the /complaints/targets picker options) — { num, from_city, to_city, ... }
// for a lead, { lead_num, factor, summ, currency, ... } for a factoring —
// so these read straight off that object, no client-side join needed.

// Short "№{num}" label, same convention as
// customer-tenders/model/tender-lead-option.helpers.js's
// getLeadOptionNumberLabel, reused here for the complaint target picker and
// for displaying "which shipment" on a complaint card/modal.
/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadTargetLabel(lead) {
   if (!lead) {
      return i18n.t("errors.leadNotFound");
   }

   const number = Number(lead.num);
   const numberLabel = Number.isFinite(number) && number > 0 ? `№${number}` : `#${lead.id}`;

   return `${numberLabel} · ${lead.from_city || '?'} → ${lead.to_city || '?'}`;
}

// No short-label formatter exists for factoring deals anywhere in the
// codebase today (unlike leads) — this is built from scratch here, scoped
// to the complaints widget only, per the audit's finding #4.
/**
 * @param {object|null|undefined} factoring
 * @returns {string}
 */
export function getFactoringTargetLabel(factoring) {
   if (!factoring) {
      return i18n.t("errors.factoringNotFound");
   }

   const amount = Number(factoring.summ);
   const amountLabel = Number.isFinite(amount)
      ? `${new Intl.NumberFormat('ru-RU').format(amount)} ${factoring.currency || 'KZT'}`
      : '';

   return [factoring.factor, amountLabel].filter(Boolean).join(' · ');
}

/**
 * @param {object|null|undefined} target
 * @returns {string|null}
 */
export function getComplaintTargetLabel(target) {
   if (!target) {
      return null;
   }

   if (target.type === 'lead') {
      return getLeadTargetLabel(target);
   }

   if (target.type === 'factoring') {
      return getFactoringTargetLabel(target);
   }

   return null;
}

/**
 * @param {object|null|undefined} target
 * @returns {string|null}
 */
export function getComplaintTargetTypeLabel(target) {
   if (target?.type === 'lead') {
      return i18n.t("enums.complaintTarget.shipment");
   }

   if (target?.type === 'factoring') {
      return i18n.t("enums.complaintTarget.factoring");
   }

   return null;
}

// --- File attachments --------------------------------------------------
// Deliberately NOT reusing chat-widget's chat.helpers.js constants — the
// requirements differ (3 files / 100MB / image+video+docx+pdf here vs.
// 5 files / 10MB / image+pdf+office-docs there).

export const COMPLAINT_ATTACHMENT_MAX_COUNT = 3;
export const COMPLAINT_ATTACHMENT_MAX_SIZE_MB = 100;
export const COMPLAINT_ATTACHMENT_MAX_SIZE_BYTES =
   COMPLAINT_ATTACHMENT_MAX_SIZE_MB * 1024 * 1024;

export const COMPLAINT_ATTACHMENT_ALLOWED_EXTENSIONS = ['docx', 'pdf'];

/**
 * Проверяет типа вложения претензии allowed.
 *
 * @param {*} file
 * @returns {*}
 */
function isAllowedComplaintAttachmentType(file) {
   if (file.type?.startsWith('image/') || file.type?.startsWith('video/')) {
      return true;
   }

   if (file.type === 'application/pdf') {
      return true;
   }

   if (
      file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
   ) {
      return true;
   }

   const extension = String(file.name || '').split('.').pop()?.toLowerCase();

   return (
      COMPLAINT_ATTACHMENT_ALLOWED_EXTENSIONS.includes(extension) ||
      Boolean(extension === 'jpg' || extension === 'jpeg' || extension === 'png' || extension === 'webp')
   );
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
      return i18n.t("common.units.bytes", { value: size });
   }

   if (size < 1024 * 1024) {
      return i18n.t("common.units.kilobytes", { value: (size / 1024).toFixed(0) });
   }

   return i18n.t("common.units.megabytes", { value: (size / 1024 / 1024).toFixed(1) });
}

// Shared by both the attachments field (on selection) and the form's
// submit-time validation, per the spec's "same validator, not duplicated
// rules" requirement.
/**
 * @param {File} file
 * @returns {string}
 */
export function validateComplaintAttachmentFile(file) {
   if (!isAllowedComplaintAttachmentType(file)) {
      return i18n.t("complaints.attachments.allowedTypes");
   }

   if (file.size > COMPLAINT_ATTACHMENT_MAX_SIZE_BYTES) {
      return i18n.t("complaints.attachments.maxSize", {
         size: COMPLAINT_ATTACHMENT_MAX_SIZE_MB,
      });
   }

   return '';
}

// Lazy-preview threshold: only auto-eligible for an inline image preview
// (still behind an explicit click, never eager) when the file is under
// this size — a judgment call to avoid decoding a huge image into memory
// just because the user clicked "предпросмотр". Video files always get an
// explicit play-on-demand control regardless of size (a <video> element
// streams rather than decoding the whole file up front).
export const COMPLAINT_PREVIEW_IMAGE_MAX_BYTES = 20 * 1024 * 1024;

/**
 * @param {string|null|undefined} mimeType
 * @param {number|null|undefined} size
 * @returns {boolean}
 */
export function isPreviewableImage(mimeType, size) {
   return (
      Boolean(mimeType?.startsWith('image/')) &&
      (size ?? 0) <= COMPLAINT_PREVIEW_IMAGE_MAX_BYTES
   );
}

/**
 * @param {string|null|undefined} mimeType
 * @returns {boolean}
 */
export function isPreviewableVideo(mimeType) {
   return Boolean(mimeType?.startsWith('video/'));
}

// Already-uploaded files come back from the backend as { index, name, url }
// only — no mime type — so previews/icons for them go off the file
// extension instead of File.type (which pending, not-yet-uploaded
// attachments use via the mime-based helpers above).
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const VIDEO_EXTENSIONS = ['mp4', 'mov', 'avi', 'webm', 'mkv'];

/**
 * @param {string|null|undefined} name
 * @returns {string}
 */
export function getFileExtension(name) {
   return String(name || '').split('.').pop()?.toLowerCase() || '';
}

/**
 * @param {string|null|undefined} name
 * @returns {boolean}
 */
export function isImageFileName(name) {
   return IMAGE_EXTENSIONS.includes(getFileExtension(name));
}

/**
 * @param {string|null|undefined} name
 * @returns {boolean}
 */
export function isVideoFileName(name) {
   return VIDEO_EXTENSIONS.includes(getFileExtension(name));
}

/**
 * @param {string|null|undefined} name
 * @param {number|null|undefined} size
 * @returns {boolean}
 */
export function isPreviewableImageByName(name, size) {
   return isImageFileName(name) && (size ?? 0) <= COMPLAINT_PREVIEW_IMAGE_MAX_BYTES;
}

/**
 * @param {string|null|undefined} name
 * @returns {boolean}
 */
export function isPreviewableVideoByName(name) {
   return isVideoFileName(name);
}

/**
 * @param {File[]} files
 * @returns {string}
 */
export function validateComplaintAttachments(files) {
   if (files.length > COMPLAINT_ATTACHMENT_MAX_COUNT) {
      return i18n.t("complaints.attachments.maxCount", { count: COMPLAINT_ATTACHMENT_MAX_COUNT });
   }

   for (const file of files) {
      const fileError = validateComplaintAttachmentFile(file);

      if (fileError) {
         return fileError;
      }
   }

   return '';
}
