import { normalizeLocationValue } from '../../customer-leads/model/lead-edit-form.helpers';
// normalizeLocationValue — из lead-edit-form.helpers

/**
 * Преобразует null or number.
 *
 * @param {*} value
 * @returns {*}
 */
function toNumberOrNull(value) {
   if (value === null || value === undefined || value === '') {
      return null;
   }

   const number = Number(value);

   return Number.isFinite(number) ? number : null;
}

/**
 * Преобразует null or number positive.
 *
 * @param {*} value
 * @returns {boolean}
 */
function toPositiveNumberOrNull(value) {
   const number = toNumberOrNull(value);

   return number !== null && number > 0 ? number : null;
}

/**
 * Преобразует string time даты.
 *
 * @param {*} value
 * @returns {*}
 */
function toDateTimeString(value) {
   if (!value) {
      return '';
   }

   if (typeof value === 'string') {
      return value;
   }

   if (typeof value === 'object' && typeof value.date === 'string') {
      return value.date;
   }

   return '';
}

/**
 * Вспомогательная функция: частей location join.
 *
 * @param {Array} parts
 * @returns {string}
 */
function joinLocationParts(parts) {
   const uniqueParts = [];

   for (const part of parts) {
      const text = String(part ?? '').trim();

      if (text && !uniqueParts.includes(text)) {
         uniqueParts.push(text);
      }
   }

   return uniqueParts.join(', ');
}

/**
 * Возвращает labels location.
 *
 * @param {*} location
 * @returns {object}
 */
function getLocationLabels(location) {
   if (!location || typeof location !== 'object') {
      const label = normalizeLocationValue(location);

      return { label, fullLabel: label };
   }

   const fullLabel =
      joinLocationParts([
         location.country,
         location.region,
         location.city,
         location.address,
      ]) || normalizeLocationValue(location);

   const shortLabel =
      joinLocationParts([location.city, location.region]) || fullLabel;

   return { label: shortLabel, fullLabel };
}

/**
 * Возвращает at start точки first.
 *
 * @param {*} apiLead
 * @returns {*}
 */
function getFirstPointStartAt(apiLead) {
   const schedules = Array.isArray(apiLead?.point_schedules)
      ? apiLead.point_schedules.filter(Boolean)
      : [];

   if (schedules.length === 0) {
      return '';
   }

   const firstSchedule =
      schedules.find((schedule) => Number(schedule?.point_index) === 0) ||
      schedules[0];

   return firstSchedule?.start_at || '';
}

/**
 * Возвращает груза first.
 *
 * @param {*} apiLead
 * @returns {*}
 */
function getFirstCargo(apiLead) {
   if (Array.isArray(apiLead?.cargos)) {
      return apiLead.cargos.find(Boolean) || null;
   }

   return apiLead?.cargo || null;
}

/**
 * Приводит к единому виду api from ТН ВЭД.
 *
 * @param {*} cargo
 * @returns {string|null}
 */
function normalizeTnvedFromApi(cargo) {
   const code = String(cargo?.tnved?.code ?? cargo?.tnved_code ?? '').trim();

   if (!code) {
      return null;
   }

   return { code, name: String(cargo?.tnved?.name ?? '').trim() };
}

/**
 * Преобразует api from details груза.
 *
 * @param {*} cargo
 * @returns {object|null}
 */
function mapCargoDetailsFromApi(cargo) {
   if (!cargo) {
      return null;
   }

   return {
      name: cargo.name || '',
      description: cargo.description || '',
      type: cargo.type || '',
      weightKg: toPositiveNumberOrNull(cargo.weight_kg),
      widthCm: toPositiveNumberOrNull(cargo.width_cm),
      heightCm: toPositiveNumberOrNull(cargo.height_cm),
      lengthCm: toPositiveNumberOrNull(cargo.length_cm),
      cargoPrice: toPositiveNumberOrNull(cargo.cargo_price),
      volume: toPositiveNumberOrNull(cargo.volume),
      tnved: normalizeTnvedFromApi(cargo),
   };
}

/**
 * Преобразует api from точек маршрута.
 *
 * @param {*} apiLead
 * @returns {Array|object}
 */
function mapWaypointsFromApi(apiLead) {
   const waypoints = Array.isArray(apiLead?.waypoints)
      ? apiLead.waypoints.filter(Boolean)
      : [];

   return waypoints.map((waypoint) => {
      const labels = getLocationLabels(waypoint);

      return {
         label: labels.fullLabel || labels.label,
         type: waypoint.type || '',
         isPassed: Boolean(waypoint.is_passed),
      };
   });
}

/**
 * Преобразует api from schedules точки.
 *
 * @param {*} apiLead
 * @returns {*}
 */
function mapPointSchedulesFromApi(apiLead) {
   const schedules = Array.isArray(apiLead?.point_schedules)
      ? apiLead.point_schedules.filter(Boolean)
      : [];

   return schedules
      .map((schedule, index) => ({
         pointIndex: toNumberOrNull(schedule.point_index) ?? index,
         startAt: toDateTimeString(schedule.start_at),
         endAt: toDateTimeString(schedule.end_at),
      }))
      .sort((first, second) => first.pointIndex - second.pointIndex);
}

/**
 * Вспомогательная функция: string filled first.
 *
 * @param {*} values
 * @returns {*}
 */
function firstFilledString(values) {
   for (const value of values) {
      const text = String(value ?? '').trim();

      if (text) {
         return text;
      }
   }

   return '';
}

/**
 * Преобразует api from contacts.
 *
 * @param {*} apiLead
 * @returns {object|null}
 */
function mapContactsFromApi(apiLead) {
   const sources = [
      apiLead?.contacts,
      apiLead?.contact,
      apiLead?.customer,
      apiLead?.creator,
      apiLead,
   ].filter((source) => source && typeof source === 'object');

   const phone = firstFilledString(
      sources.flatMap((source) => [
         source.phone,
         source.number,
         source.person_phone,
         source.contact_phone,
         source.phone_number,
      ]),
   );

   const email = firstFilledString(
      sources.flatMap((source) => [
         source.email,
         source.person_email,
         source.contact_email,
      ]),
   );

   if (!phone && !email) {
      return null;
   }

   return { phone, email };
}

/**
 * @param {object|null} apiLead
 * @returns {object|null}
 */
export function mapAdvertisementLeadFromApi(apiLead) {
   if (!apiLead) {
      return null;
   }

   const from = getLocationLabels(apiLead.from_location ?? apiLead.from);
   const to = getLocationLabels(apiLead.to_location ?? apiLead.to);
   const cargo = getFirstCargo(apiLead);

   return {
      id: apiLead.id ?? null,
      num: toPositiveNumberOrNull(apiLead.num),
      status: apiLead.status || 'new',
      createdAt: toDateTimeString(apiLead.created_at),
      fromLocation: from.label,
      toLocation: to.label,
      fromLocationFull: from.fullLabel,
      toLocationFull: to.fullLabel,
      cargo: cargo?.name || '',
      weightKg: toPositiveNumberOrNull(cargo?.weight_kg),
      price: toPositiveNumberOrNull(apiLead.price ?? apiLead.summ),
      currency: apiLead.currency || 'KZT',
      firstPointAt: toDateTimeString(getFirstPointStartAt(apiLead)),
      transportationPrice: toPositiveNumberOrNull(apiLead.transportation_price),
      vat: apiLead.vat ?? null,
      gracePeriodDays: toPositiveNumberOrNull(apiLead.grace_period_days),
      typeTransport: apiLead.type_transport || '',
      typeLoading: apiLead.type_loading || '',
      typePackaging: apiLead.type_packaging || '',
      typeComposition: apiLead.type_composition || '',
      cargoDetails: mapCargoDetailsFromApi(cargo),
      pointSchedules: mapPointSchedulesFromApi(apiLead),
      waypoints: mapWaypointsFromApi(apiLead),
      contacts: mapContactsFromApi(apiLead),
      raw: apiLead,
   };
}

/**
 * @param {object|null} apiAdvertisement
 * @returns {object|null}
 */
export function mapAdvertisementFromApi(apiAdvertisement) {
   if (!apiAdvertisement) {
      return null;
   }

   const lead = mapAdvertisementLeadFromApi(apiAdvertisement.lead);

   return {
      id: String(apiAdvertisement.id ?? ''),
      typeSource: apiAdvertisement.type_source || 'customer',
      expiredAt: toDateTimeString(apiAdvertisement.expired_at),
      closedAt: toDateTimeString(apiAdvertisement.closed_at) || null,
      createdAt: toDateTimeString(apiAdvertisement.created_at),
      leadId: lead?.id ?? null,
      lead,
   };
}

/**
 * @param {object|object[]} data
 * @param {{ page?: number, perPage?: number }} [fallback]
 * @returns {object}
 */
export function mapAdvertisementsResponseFromApi(
   data,
   { page = 1, perPage = 10 } = {},
) {
   const rawResults = Array.isArray(data?.results)
      ? data.results
      : Array.isArray(data)
        ? data
        : [];

   const results = rawResults.map(mapAdvertisementFromApi).filter(Boolean);

   return {
      results,
      page: toPositiveNumberOrNull(data?.page) ?? page,
      perPage: toPositiveNumberOrNull(data?.per_page) ?? perPage,
      count: toNumberOrNull(data?.count) ?? results.length,
   };
}

/**
 * @param {object|null} createdLead
 * @returns {object|null}
 */
export function mapCreatedLeadToAdvertisementLead(createdLead) {
   return mapAdvertisementLeadFromApi(createdLead?.raw || createdLead);
}
