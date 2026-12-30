const EMPTY_VEHICLE_NUMBER_VALUES = ['NULL', 'UNDEFINED', '-'];

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatVehicleNumber(value) {
   if (value === null || value === undefined) {
      return '';
   }

   const normalized = String(value)
      .trim()
      .toUpperCase()
      .replace(/\s+/g, ' ');

   if (!normalized || EMPTY_VEHICLE_NUMBER_VALUES.includes(normalized)) {
      return '';
   }

   return normalized;
}

/**
 * @param {object|string|null} driver
 * @param {object|null} lead
 * @returns {string}
 */
export function getDriverVehicleNumber(driver, lead) {
   const rawValue =
      (driver && typeof driver === 'object' ? driver.vehicle_number : null) ??
      lead?.vehicle_number ??
      lead?.raw?.vehicle_number ??
      null;

   return formatVehicleNumber(rawValue);
}
