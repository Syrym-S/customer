const REPORT_TIMEZONE = 'Asia/Almaty';

/**
 * @returns {string}
 */
export function getTodayDateInputValue() {
   return new Intl.DateTimeFormat('en-CA', {
      timeZone: REPORT_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
   }).format(new Date());
}

/**
 * @param {string} dateFrom
 * @param {string} dateTo
 * @returns {boolean}
 */
export function isDateRangeValid(dateFrom, dateTo) {
   if (!dateFrom || !dateTo) {
      return false;
   }

   return dateFrom <= dateTo;
}

/**
 * Возвращает disposition content from имени файла.
 *
 * @param {*} contentDisposition
 * @returns {*}
 */
function getFilenameFromContentDisposition(contentDisposition) {
   if (!contentDisposition) {
      return null;
   }

   const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);

   return match ? decodeURIComponent(match[1]) : null;
}

/**
 * @param {string|null|undefined} contentDisposition
 * @param {string} dateFrom
 * @param {string} dateTo
 * @returns {string}
 */
export function getExportReportFilename(contentDisposition, dateFrom, dateTo) {
   return (
      getFilenameFromContentDisposition(contentDisposition) ||
      `leads-report_${dateFrom}_${dateTo}.xlsx`
   );
}

/**
 * @param {Blob} blob
 * @param {string} filename
 * @returns {void}
 */
export function downloadBlob(blob, filename) {
   const objectUrl = URL.createObjectURL(blob);
   const link = document.createElement('a');

   link.href = objectUrl;
   link.download = filename;
   document.body.appendChild(link);
   link.click();
   link.remove();
   URL.revokeObjectURL(objectUrl);
}

/**
 * @param {object} error
 * @param {string} fallbackMessage
 * @returns {Promise<string>}
 */
export async function parseBlobErrorMessage(error, fallbackMessage) {
   const data = error?.response?.data;

   if (!(data instanceof Blob)) {
      return (
         error?.response?.data?.message || error?.message || fallbackMessage
      );
   }

   try {
      const text = await data.text();
      const parsed = JSON.parse(text);

      return parsed?.message || parsed?.error || fallbackMessage;
   } catch {
      return fallbackMessage;
   }
}
