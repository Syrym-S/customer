import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

// TODO(backend): neither the lead API nor GET /customer/avr/v1/{id} exposes the
// forwarder's own AVR signature — `signed` there is the customer's, and the
// presence of `document` only means the PDF was generated. Until a real field
// (e.g. `forwarder_signed`) exists, the single trustworthy signal is the 422
// "Экспедитор ещё не подписал акт" from POST /sign, so this state stays
// null (unknown) until a sign attempt resolves it.
/**
 * Reads the raw API flag: the adapted Lead model does not carry it.
 *
 * @param {object|null|undefined} lead
 * @returns {boolean|null}
 */
export function getForwarderAvrSignedState(lead) {
   if (typeof lead?.forwarder_avr_signed === 'boolean') {
      return lead.forwarder_avr_signed;
   }

   return null;
}

/**
 * @param {boolean|null|undefined} signed
 * @returns {string}
 */
export function getAvrPartyStatusLabel(signed) {
   return signed ? i18n.t("enums.signature.signedM") : i18n.t("enums.signature.notSignedM");
}

/**
 * @param {boolean|null|undefined} signed
 * @returns {string}
 */
export function getAvrPartyStatusColor(signed) {
   return signed ? 'success' : 'default';
}
