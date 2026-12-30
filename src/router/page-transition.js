const DEFAULT_SECTION = "leads";
const SCOPE_SEGMENT = "customer";

const SECTION_ALIASES = {
  factoring: "factorings",
};

const SHEET_SECTIONS = new Set(["profile", "settings"]);

/**
 * Возвращает section page.
 *
 * @param {string} pathname
 * @returns {*}
 */
export function getPageSection(pathname) {
  const segments = (pathname || "").split("/").filter(Boolean);
  const scopeIndex = segments.indexOf(SCOPE_SEGMENT);

  if (scopeIndex === -1) {
    return segments[0] || DEFAULT_SECTION;
  }

  const section = segments[scopeIndex + 1] || DEFAULT_SECTION;

  return SECTION_ALIASES[section] || section;
}

/**
 * Проверяет section sheet.
 *
 * @param {string} pathname
 * @returns {*}
 */
export function isSheetSection(pathname) {
  return SHEET_SECTIONS.has(getPageSection(pathname));
}

/**
 * Возвращает индекса истории.
 *
 * @returns {boolean}
 */
export function getHistoryIndex() {
  const index = window?.history?.state?.idx;

  return typeof index === "number" ? index : null;
}

/**
 * Вспомогательная функция: анимации уменьшенной предпочтений.
 *
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return Boolean(
    window?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  );
}
