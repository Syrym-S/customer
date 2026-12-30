import {
   cargoVolumeBackendToM3,
   cargoVolumeField,
   leadTransportationFields,
} from './lead-transportation.helpers';
// cargoVolumeBackendToM3, cargoVolumeField, leadTransportationFields — из
//    lead-transportation.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

/**
 * Возвращает path from названия file.
 *
 * @param {*} value
 * @returns {*}
 */
function getFileNameFromPath(value) {
   if (!value) return '';

   const cleanValue = String(value).split('?')[0].split('#')[0];
   const parts = cleanValue.split('/');

   return decodeURIComponent(parts[parts.length - 1] || '');
}

/**
 * Приводит к единому виду значения типа груза.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCargoTypeValue(value) {
   if (!value) {
      return i18n.t("common.empty.notSpecifiedM");
   }

   if (typeof value === 'string') {
      return value.trim() || i18n.t("common.empty.notSpecifiedM");
   }

   if (typeof value === 'object') {
      return (
         value.name || value.title || value.label || value.type || i18n.t("common.empty.notSpecifiedM")
      );
   }

   return String(value);
}

/**
 * Приводит к единому виду цены api.
 *
 * @param {*} value
 * @returns {boolean|null}
 */
function normalizeApiPrice(value) {
   if (value === '' || value === null || value === undefined) {
      return null;
   }

   const number = Number(value);

   if (Number.isNaN(number)) {
      return null;
   }

   return number === 0 ? null : number;
}

/**
 * Преобразует заказа from экспедитора.
 *
 * @param {*} apiLead
 * @returns {object}
 */
function mapForwarderFromLead(apiLead) {
   const forwarderRaw =
      apiLead.forwarder ||
      apiLead.forwarder_data ||
      apiLead.expeditor ||
      apiLead.expediter ||
      null;

   // Search endpoint (/customer/v1/leads/search) returns `forwarder` as a
   // plain display-name string instead of an object — see
   // mapTenderLeadSearchItemFromApi in tender.adapter.js for the same shape.
   if (typeof forwarderRaw === 'string') {
      const trimmed = forwarderRaw.trim();

      return {
         id: apiLead.forwarder_id ?? null,
         fullName: trimmed || i18n.t("common.empty.notSpecifiedM"),
         companyName: '',
         companyBin: '',
         phone: '',
      };
   }

   const forwarder = forwarderRaw;

   return {
      id: forwarder?.id ?? apiLead.forwarder_id ?? null,

      fullName:
         forwarder?.person_fio ?? i18n.t("common.empty.notSpecifiedM"),

      companyName: forwarder?.company_name ?? '',

      companyBin: forwarder?.company_bin ?? '',

      phone: forwarder?.person_phone ?? '',

      email: forwarder?.email ?? '',
   };
}

/**
 * Преобразует api from file заказа.
 *
 * @param {*} apiFile
 * @param {number} index
 * @returns {object}
 */
function mapLeadFileFromApi(apiFile, index) {
   const fileNameFromUrl = getFileNameFromPath(apiFile.url);
   const fileNameFromPath = getFileNameFromPath(apiFile.path);

   const fileName =
      apiFile.file_name ||
      apiFile.fileName ||
      apiFile.original_name ||
      apiFile.originalName ||
      apiFile.filename ||
      apiFile.original_filename ||
      fileNameFromUrl ||
      fileNameFromPath ||
      `file-${index + 1}`;

   return {
      id: apiFile.path ?? apiFile.url ?? apiFile.id ?? `file-${index}`,
      name: apiFile.name ?? apiFile.title ?? i18n.t("common.fields.document"),
      context: apiFile.context ?? '',
      fileName,
      fileUrl: apiFile.url ?? apiFile.path ?? '#',
      fileType: apiFile.type ?? apiFile.mime_type ?? '',
      createdAt: apiFile.created_at ?? null,
      path: apiFile.path ?? '',
      source: apiFile.source ?? 'customer',
      raw: apiFile,
   };
}

/**
 * @param {object|object[]} response
 * @returns {object[]}
 */
export function mapLeadDocumentsResponseFromApi(response) {
   const files = Array.isArray(response)
      ? response
      : (response?.files ?? response?.data?.files ?? []);

   return Array.isArray(files) ? files.map(mapLeadFileFromApi) : [];
}

/**
 * Преобразует api from документов заказа.
 *
 * @param {*} apiLead
 * @returns {Array}
 */
function mapLeadDocumentsFromApi(apiLead) {
   const files =
      apiLead.files ??
      apiLead.documents ??
      apiLead.docs ??
      apiLead.attachments ??
      [];

   if (!Array.isArray(files)) {
      return [];
   }

   return files.map(mapLeadFileFromApi);
}

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeText(value) {
   if (value === null || value === undefined) {
      return '';
   }

   return String(value).trim();
}

/**
 * Возвращает description груза.
 *
 * @param {*} apiCargo
 * @returns {*}
 */
function getCargoDescription(apiCargo) {
   return apiCargo?.context ?? apiCargo?.comment ?? apiCargo?.description ?? '';
}

/**
 * Приводит к единому виду api from ТН ВЭД.
 *
 * @param {*} apiCargo
 * @returns {*}
 */
function normalizeTnvedFromApi(apiCargo) {
   if (apiCargo?.tnved?.code) {
      return apiCargo.tnved;
   }

   const code = normalizeText(apiCargo?.tnved_code);

   return code ? { code, name: '' } : null;
}

/**
 * Приводит к единому виду api from груза.
 *
 * @param {*} [apiCargo]
 * @returns {object}
 */
function normalizeCargoFromApi(apiCargo = {}) {
   const type = normalizeCargoTypeValue(apiCargo.type);
   const name = normalizeText(apiCargo.name) || type || i18n.t("common.empty.notSpecifiedM");
   const description = getCargoDescription(apiCargo);

   return {
      id: apiCargo.id ?? null,
      name,
      description,
      context: description,
      rawDescription: apiCargo.description ?? '',

      weight_kg: apiCargo.weight_kg ?? null,
      cargo_price: apiCargo.cargo_price ?? null,

      type,

      volume_m3: cargoVolumeBackendToM3(apiCargo[cargoVolumeField]),
      width_cm: apiCargo.width_cm ?? null,
      height_cm: apiCargo.height_cm ?? null,
      length_cm: apiCargo.length_cm ?? null,
      tnved: normalizeTnvedFromApi(apiCargo),

      raw: apiCargo,
   };
}

/**
 * Преобразует api from грузов заказа.
 *
 * @param {*} apiLead
 * @returns {Array}
 */
function mapLeadCargosFromApi(apiLead) {
   if (!Array.isArray(apiLead.cargos)) {
      return [];
   }

   return apiLead.cargos.map((cargo) => normalizeCargoFromApi(cargo));
}

/**
 * Приводит к единому виду api from точки маршрута.
 *
 * @param {*} [waypoint]
 * @param {number} index
 * @returns {object}
 */
function normalizeWaypointFromApi(waypoint = {}, index) {
   const lat = waypoint.lat ?? waypoint.latitude ?? null;
   const lon = waypoint.lon ?? waypoint.lng ?? waypoint.longitude ?? null;
   const address = normalizeText(waypoint.address || waypoint.label);

   return {
      id: waypoint.id ?? `waypoint-${index}`,

      country: waypoint.country ?? '',
      region: waypoint.region ?? '',
      city: waypoint.city ?? '',
      address,
      label: address,

      lat,
      lon,
      lng: lon,

      is_passed: Boolean(waypoint.is_passed),
      type: waypoint.type ?? null,

      raw: waypoint,
   };
}

/**
 * Преобразует api from точек маршрута заказа.
 *
 * @param {*} apiLead
 * @returns {Array}
 */
function mapLeadWaypointsFromApi(apiLead) {
   const waypoints = apiLead.waypoints ?? apiLead.route?.waypoints ?? [];

   if (!Array.isArray(waypoints)) {
      return [];
   }

   return waypoints.map(normalizeWaypointFromApi);
}

/**
 * @param {object} apiLead
 * @returns {object}
 */
export function mapLeadFromApi(apiLead) {
   const cargos = mapLeadCargosFromApi(apiLead);
   const waypoints = mapLeadWaypointsFromApi(apiLead);
   const price = normalizeApiPrice(apiLead.price);
   const firstCargo = cargos[0];

   return {
      id: apiLead.id,
      num: apiLead.num ?? apiLead.id,

      created_by: apiLead.created_by || '',

      customer:
         apiLead.customer?.name ||
         apiLead.customer ||
         apiLead.creator?.name ||
         i18n.t("leads.details.noCustomer"),

      forwarder: mapForwarderFromLead(apiLead),

      // `from`/`to` are the search endpoint's flat address-string fields —
      // see mapTenderLeadSearchItemFromApi in tender.adapter.js.
      from_location:
         apiLead.from_location ||
         apiLead.route?.from?.address ||
         apiLead.route?.from?.city ||
         apiLead.from ||
         i18n.t("common.empty.notSpecifiedN"),

      to_location:
         apiLead.to_location ||
         apiLead.route?.to?.address ||
         apiLead.route?.to?.city ||
         apiLead.to ||
         i18n.t("common.empty.notSpecifiedN"),

      waypoints,
      point_schedules: Array.isArray(apiLead.point_schedules)
         ? apiLead.point_schedules
         : [],

      price,
      summ: price,
      currency: apiLead.currency ?? 'KZT',

      status: apiLead.status || 'unknown',
      emergency_situation_comment: apiLead.emergency_situation_comment || '',
      is_tender: Boolean(apiLead.is_tender),
      is_draft: Boolean(apiLead.is_draft),
      is_international: Boolean(apiLead.is_international),

      transportation_price: apiLead.transportation_price ?? null,
      vat: apiLead.vat ?? null,
      grace_period_days: apiLead.grace_period_days ?? null,
      pass_verify: Boolean(apiLead.pass_verify),
      gsm: apiLead.gsm ?? false,
      created_at: apiLead.created_at ?? null,
      updated_at: apiLead.updated_at ?? null,

      cargo: firstCargo,
      cargos,

      driver: apiLead.driver ?? i18n.t("common.empty.notAssigned"),
      vehicle_number:
         apiLead.driver?.vehicle_number ?? apiLead.vehicle_number ?? null,

      creator: apiLead.creator ?? null,
      person: apiLead.person ?? null,
      files: apiLead.files ?? [],
      documents: mapLeadDocumentsFromApi(apiLead),
      agreement: apiLead.agreement ?? null,
      geows: apiLead.geows ?? null,

      loadingType: apiLead[leadTransportationFields.loadingType] ?? null,
      packagingType: apiLead[leadTransportationFields.packagingType] ?? null,
      compositionType:
         apiLead[leadTransportationFields.compositionType] ?? null,
      transportType: apiLead[leadTransportationFields.transportType] ?? null,
      gos_number: apiLead.gos_number ?? null,

      raw: apiLead,
   };
}

/**
 * @param {object} response
 * @returns {object}
 */
export function mapLeadsResponseFromApi(response) {
   return {
      leads: Array.isArray(response.results)
         ? response.results.map(mapLeadFromApi)
         : [],
      page: response.page ?? 1,
      perPage: response.per_page ?? 4,
      count: response.count ?? 0,
   };
}

/**
 * @param {object} response
 * @returns {object|null}
 */
export function mapLeadDetailsResponseFromApi(response) {
   return response?.data ? mapLeadFromApi(response.data) : null;
}
