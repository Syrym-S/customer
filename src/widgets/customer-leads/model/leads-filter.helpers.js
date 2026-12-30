import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

export const ALL_STATUSES_VALUE = 'all';

export const leadsPeriodPresets = {
   TODAY: 'today',
   WEEK: 'week',
   MONTH: 'month',
   CUSTOM: 'custom',
};

const presetDaySpans = {
   [leadsPeriodPresets.TODAY]: 0,
   [leadsPeriodPresets.WEEK]: 6,
   [leadsPeriodPresets.MONTH]: 29,
};

export const leadsPeriodPresetOptions = [
   { value: leadsPeriodPresets.TODAY, labelKey: 'common.period.today' },
   { value: leadsPeriodPresets.WEEK, labelKey: 'common.period.week' },
   { value: leadsPeriodPresets.MONTH, labelKey: 'common.period.month' },
   { value: leadsPeriodPresets.CUSTOM, labelKey: 'common.period.custom' },
];

/**
 * Преобразует значения input даты.
 *
 * @param {*} date
 * @returns {string}
 */
function toDateInputValue(date) {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, '0');
   const day = String(date.getDate()).padStart(2, '0');

   return `${year}-${month}-${day}`;
}

/**
 * @param {string} preset
 * @returns {{ dateFrom: string, dateTo: string }}
 */
export function getPeriodPresetRange(preset) {
   const daySpan = presetDaySpans[preset];

   if (daySpan === undefined) {
      return { dateFrom: '', dateTo: '' };
   }

   const rangeEnd = new Date();
   const rangeStart = new Date();

   rangeStart.setDate(rangeStart.getDate() - daySpan);

   return {
      dateFrom: toDateInputValue(rangeStart),
      dateTo: toDateInputValue(rangeEnd),
   };
}

/**
 * @param {string|null|undefined} dateFrom
 * @param {string|null|undefined} dateTo
 * @returns {string}
 */
export function resolvePeriodPreset(dateFrom, dateTo) {
   if (!dateFrom && !dateTo) {
      return '';
   }

   const matchedPreset = Object.keys(presetDaySpans).find((preset) => {
      const range = getPeriodPresetRange(preset);

      return range.dateFrom === dateFrom && range.dateTo === dateTo;
   });

   return matchedPreset || leadsPeriodPresets.CUSTOM;
}

/**
 * @param {string|null|undefined} value
 * @returns {boolean}
 */
export function isNumericSearchQuery(value) {
   return /^\d+$/.test(String(value ?? '').trim());
}

/**
 * @param {{ status?: string, dateFrom?: string, dateTo?: string }} filters
 * @returns {number}
 */
export function getLeadsFiltersCount({ status, dateFrom, dateTo }) {
   let filtersCount = 0;

   if (status) {
      filtersCount += 1;
   }

   if (dateFrom || dateTo) {
      filtersCount += 1;
   }

   return filtersCount;
}

/**
 * Форматирует для показа даты периода.
 *
 * @param {*} value
 * @returns {*}
 */
function formatPeriodDate(value) {
   const timestamp = Date.parse(value);

   if (Number.isNaN(timestamp)) {
      return value;
   }

   return new Date(timestamp).toLocaleDateString(i18n.language, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
   });
}

/**
 * @param {string|null|undefined} dateFrom
 * @param {string|null|undefined} dateTo
 * @param {boolean} [forceCustom]
 * @returns {string}
 */
export function getPeriodFilterLabel(dateFrom, dateTo, forceCustom = false) {
   const preset = forceCustom
      ? leadsPeriodPresets.CUSTOM
      : resolvePeriodPreset(dateFrom, dateTo);

   if (!preset || (!dateFrom && !dateTo)) {
      return '';
   }

   if (preset !== leadsPeriodPresets.CUSTOM) {
      const option = leadsPeriodPresetOptions.find(
         (presetOption) => presetOption.value === preset,
      );

      return `${i18n.t('common.period.label')}: ${i18n.t(option.labelKey)}`;
   }

   if (dateFrom && dateTo) {
      return `${formatPeriodDate(dateFrom)} – ${formatPeriodDate(dateTo)}`;
   }

   if (dateFrom) {
      return `${i18n.t('common.fields.dateFrom')}: ${formatPeriodDate(dateFrom)}`;
   }

   return `${i18n.t('common.fields.dateTo')}: ${formatPeriodDate(dateTo)}`;
}
