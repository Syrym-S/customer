import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

export const EMAIL_VERIFICATION_MODAL_OPEN_EVENT =
   'customer-email-verification:modal-open';

export const EMAIL_VERIFICATION_STATUS_CHANGED_EVENT =
   'customer-email-verification:status-changed';

export const EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS = 60;

const EMAIL_VERIFICATION_RESEND_AVAILABLE_AT_KEY =
   'customer_email_verification_resend_available_at';

/**
 * @param {object|null|undefined} response
 * @returns {boolean}
 */
export function getIsEmailVerified(response) {
   return Boolean(response?.status);
}

/**
 * @returns {void}
 */
export function openEmailVerificationModal() {
   window.dispatchEvent(new CustomEvent(EMAIL_VERIFICATION_MODAL_OPEN_EVENT));
}

/**
 * @param {boolean} isVerified
 * @returns {void}
 */
export function publishEmailVerificationStatusChanged(isVerified) {
   window.dispatchEvent(
      new CustomEvent(EMAIL_VERIFICATION_STATUS_CHANGED_EVENT, {
         detail: {
            isVerified,
         },
      }),
   );
}

/**
 * @param {(event: object) => void} handler
 * @returns {() => void}
 */
export function subscribeToEmailVerificationStatusChanged(handler) {
   if (typeof handler !== 'function') {
      return () => {};
   }

   window.addEventListener(EMAIL_VERIFICATION_STATUS_CHANGED_EVENT, handler);

   return () => {
      window.removeEventListener(
         EMAIL_VERIFICATION_STATUS_CHANGED_EVENT,
         handler,
      );
   };
}

/**
 * @returns {number}
 */
export function getEmailVerificationCooldownLeft() {
   const availableAt = Number(
      window.localStorage.getItem(EMAIL_VERIFICATION_RESEND_AVAILABLE_AT_KEY) ||
         0,
   );

   if (!availableAt) {
      return 0;
   }

   const diffMs = availableAt - Date.now();

   if (diffMs <= 0) {
      window.localStorage.removeItem(
         EMAIL_VERIFICATION_RESEND_AVAILABLE_AT_KEY,
      );

      return 0;
   }

   return Math.ceil(diffMs / 1000);
}

/**
 * @param {number} [seconds]
 * @returns {number}
 */
export function startEmailVerificationCooldown(
   seconds = EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS,
) {
   const availableAt = Date.now() + seconds * 1000;

   window.localStorage.setItem(
      EMAIL_VERIFICATION_RESEND_AVAILABLE_AT_KEY,
      String(availableAt),
   );

   return seconds;
}

/**
 * @param {object|null|undefined} response
 * @returns {string}
 */
export function getResendVerificationMessage(response) {
   return (
      response?.message ||
      response?.data?.message ||
      i18n.t("verification.sent")
   );
}
