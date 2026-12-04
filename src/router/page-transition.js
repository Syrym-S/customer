const DEFAULT_SECTION = "leads";
const SCOPE_SEGMENT = "customer";

const SECTION_ALIASES = {
  factoring: "factorings",
};

const SHEET_SECTIONS = new Set(["profile", "settings"]);

export function getPageSection(pathname) {
  const segments = (pathname || "").split("/").filter(Boolean);
  const scopeIndex = segments.indexOf(SCOPE_SEGMENT);

  if (scopeIndex === -1) {
    return segments[0] || DEFAULT_SECTION;
  }

  const section = segments[scopeIndex + 1] || DEFAULT_SECTION;

  return SECTION_ALIASES[section] || section;
}

export function isSheetSection(pathname) {
  return SHEET_SECTIONS.has(getPageSection(pathname));
}

export function getHistoryIndex() {
  const index = window?.history?.state?.idx;

  return typeof index === "number" ? index : null;
}

export function prefersReducedMotion() {
  return Boolean(
    window?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  );
}
