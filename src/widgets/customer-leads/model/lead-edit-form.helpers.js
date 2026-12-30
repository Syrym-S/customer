import {
   buildPointSchedulesPayload,
   getPointScheduleByIndex,
   getScheduleDateOnly,
   havePointSchedulesChanged,
} from '../../../features/create-lead/lib/point-schedule.helpers';
// buildPointSchedulesPayload, getPointScheduleByIndex, getScheduleDateOnly,
//    havePointSchedulesChanged — из point-schedule.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import {
   cargoVolumeField,
   cargoVolumeM3ToBackend,
   leadTransportationFields,
   getTransportationEditValue,
   getTransportationPayloadValue,
} from './lead-transportation.helpers';
// cargoVolumeField, cargoVolumeM3ToBackend, leadTransportationFields,
//    getTransportationEditValue, getTransportationPayloadValue — из
//    lead-transportation.helpers

/**
 * Создаёт формы edit груза заказа пустого.
 *
 * @returns {object}
 */
function createEmptyLeadCargoEditForm() {
   return {
      name: '',
      description: '',
      weight_kg: '',
      cargo_price: '',
      type: i18n.t("common.empty.notSpecifiedM"),
      width_cm: '',
      height_cm: '',
      length_cm: '',
      volume_m3: '',
      isVolumeManual: false,
      tnved: null,
   };
}

/**
 * Приводит к единому виду edit for грузов заказа.
 *
 * @param {*} lead
 * @returns {Array}
 */
function normalizeLeadCargosForEdit(lead) {
   const sourceCargos = Array.isArray(lead?.cargos) ? lead.cargos : [];

   if (!sourceCargos.length) {
      return [createEmptyLeadCargoEditForm()];
   }

   return sourceCargos.map((cargo) => ({
      name: normalizeText(cargo.name),
      description: cargo.description ?? cargo.context ?? '',
      weight_kg: cargo.weight_kg ?? '',
      cargo_price: cargo.cargo_price ?? '',
      type: normalizeCargoTypeForUi(cargo.type),
      width_cm: cargo.width_cm ?? '',
      height_cm: cargo.height_cm ?? '',
      length_cm: cargo.length_cm ?? '',
      volume_m3: cargo.volume_m3 ?? '',
      isVolumeManual: cargo.volume_m3 !== null && cargo.volume_m3 !== undefined,
      tnved: cargo.tnved?.code ? cargo.tnved : null,
   }));
}

/**
 * Создаёт location пустого.
 *
 * @returns {object}
 */
function createEmptyLocation() {
   return {
      country: '',
      region: '',
      city: '',
      address: '',
      label: '',
   };
}

/**
 * Возвращает coordinate location.
 *
 * @param {*} location
 * @param {*} keys
 * @returns {*}
 */
function getLocationCoordinate(location, keys) {
   if (!location || typeof location !== 'object') {
      return '';
   }

   for (const key of keys) {
      const value = location[key];

      if (value === null || value === undefined || value === '') {
         continue;
      }

      const number = Number(value);

      if (!Number.isNaN(number)) {
         return number;
      }
   }

   return '';
}

/**
 * Приводит к единому виду edit for data location.
 *
 * @param {*} location
 * @returns {*}
 */
function normalizeLocationDataForEdit(location) {
   if (!location || typeof location !== 'object') {
      return createEmptyLocation();
   }

   const address = normalizeLocationValue(location);

   return {
      country: location.country || '',
      region: location.region || '',
      city: location.city || '',
      address,
      label: address,
   };
}

/**
 * Приводит к единому виду edit for точек маршрута заказа.
 *
 * @param {*} lead
 * @returns {Array|object}
 */
function normalizeLeadWaypointsForEdit(lead) {
   const sourceWaypoints = Array.isArray(lead?.waypoints) ? lead.waypoints : [];
   const pointSchedules = Array.isArray(lead?.point_schedules)
      ? lead.point_schedules
      : [];

   return sourceWaypoints.map((waypoint, index) => {
      const address = normalizeLocationValue(waypoint);
      const schedule = getPointScheduleByIndex(pointSchedules, index + 1);

      return {
         id: waypoint.id || `waypoint-${index}`,
         location: address,
         lat: waypoint.lat ?? '',
         lng: waypoint.lng ?? waypoint.lon ?? '',
         location_data: {
            country: waypoint.country || '',
            region: waypoint.region || '',
            city: waypoint.city || '',
            address,
            label: address,
         },
         type: waypoint.type || 'check_passes',
         startAt: getScheduleDateOnly(schedule?.start_at),
         endAt: getScheduleDateOnly(schedule?.end_at),
      };
   });
}

/**
 * Добавляет значения has if текста.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function addTextIfHasValue(payload, key, value) {
   const normalizedValue = normalizeText(value);

   if (normalizedValue) {
      payload[key] = normalizedValue;
   }
}

/**
 * Добавляет значения has if number.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function addNumberIfHasValue(payload, key, value) {
   const normalizedValue = normalizeNumber(value);

   if (normalizedValue !== null) {
      payload[key] = normalizedValue;
   }
}

/**
 * Приводит к единому виду полезной нагрузки for груза.
 *
 * @param {*} [cargo]
 * @param {boolean} isInternational
 * @returns {*}
 */
function normalizeCargoForPayload(cargo = {}, isInternational) {
   const payload = {};

   const name = normalizeText(cargo.name);
   const description = normalizeText(cargo.description ?? cargo.context);
   const type = normalizeCargoTypeForPayload(cargo.type);

   addTextIfHasValue(payload, 'name', name);
   addTextIfHasValue(payload, 'description', description);
   addTextIfHasValue(payload, 'type', type);

   if (isInternational) {
      addTextIfHasValue(payload, 'tnved_code', cargo.tnved?.code);
   }

   addNumberIfHasValue(payload, 'weight_kg', cargo.weight_kg);
   addNumberIfHasValue(payload, 'cargo_price', cargo.cargo_price);
   addNumberIfHasValue(payload, 'width_cm', cargo.width_cm);
   addNumberIfHasValue(payload, 'height_cm', cargo.height_cm);
   addNumberIfHasValue(payload, 'length_cm', cargo.length_cm);

   const volumeBackend = cargoVolumeM3ToBackend(cargo.volume_m3);

   if (volumeBackend !== null) {
      payload[cargoVolumeField] = volumeBackend;
   }

   return payload;
}

/**
 * Приводит к единому виду полезной нагрузки for грузов.
 *
 * @param {Array} cargos
 * @param {boolean} isInternational
 * @returns {*}
 */
function normalizeCargosForPayload(cargos, isInternational) {
   if (!Array.isArray(cargos)) {
      return [];
   }

   return cargos
      .map((cargo) => normalizeCargoForPayload(cargo, isInternational))
      .filter((cargo) => {
         return Boolean(cargo.name);
      });
}

/**
 * Вспомогательная функция: equal грузов are.
 *
 * @param {Array} nextCargos
 * @param {Array} currentCargos
 * @returns {boolean}
 */
function areCargosEqual(nextCargos, currentCargos) {
   return JSON.stringify(nextCargos) === JSON.stringify(currentCargos);
}

/**
 * @param {object|null|undefined} lead
 * @returns {object}
 */
export function createLeadEditForm(lead) {
   const cargos = normalizeLeadCargosForEdit(lead);

   if (!lead) {
      return {
         fromLocation: '',
         from_location: createEmptyLocation(),
         fromLat: '',
         fromLng: '',
         fromStartAt: '',
         fromEndAt: '',

         toLocation: '',
         to_location: createEmptyLocation(),
         toLat: '',
         toLng: '',
         toStartAt: '',
         toEndAt: '',

         waypoints: [],

         cargos: [createEmptyLeadCargoEditForm()],

         price: '',
         summ: '',
         currency: 'KZT',
         vat: i18n.t("common.fields.withoutVat"),
         is_international: false,
         gracePeriodDays: '',

         driver: '',
         forwarder: '',
         forwarderData: null,

         loadingType: '',
         packagingType: '',
         compositionType: '',
         transportType: '',
      };
   }

   const fromLocationLabel = normalizeLocationValue(lead.from_location);
   const toLocationLabel = normalizeLocationValue(lead.to_location);

   const waypoints = normalizeLeadWaypointsForEdit(lead);
   const pointSchedules = Array.isArray(lead.point_schedules)
      ? lead.point_schedules
      : [];
   const fromSchedule = getPointScheduleByIndex(pointSchedules, 0);
   const toSchedule = getPointScheduleByIndex(
      pointSchedules,
      waypoints.length + 1,
   );

   return {
      fromLocation: fromLocationLabel,
      from_location: normalizeLocationDataForEdit(lead.from_location),

      toLocation: toLocationLabel,
      to_location: normalizeLocationDataForEdit(lead.to_location),

      fromLat:
         getLocationCoordinate(lead.from_location, ['lat', 'latitude']) ||
         lead.raw?.route?.from?.lat ||
         '',

      fromLng:
         getLocationCoordinate(lead.from_location, [
            'lng',
            'lon',
            'longitude',
         ]) ||
         lead.raw?.route?.from?.lng ||
         lead.raw?.route?.from?.lon ||
         '',

      fromStartAt: getScheduleDateOnly(fromSchedule?.start_at),
      fromEndAt: getScheduleDateOnly(fromSchedule?.end_at),

      toLat:
         getLocationCoordinate(lead.to_location, ['lat', 'latitude']) ||
         lead.raw?.route?.to?.lat ||
         '',

      toLng:
         getLocationCoordinate(lead.to_location, ['lng', 'lon', 'longitude']) ||
         lead.raw?.route?.to?.lng ||
         lead.raw?.route?.to?.lon ||
         '',

      toStartAt: getScheduleDateOnly(toSchedule?.start_at),
      toEndAt: getScheduleDateOnly(toSchedule?.end_at),

      waypoints,

      cargos,

      price: lead.price ?? '',
      summ: lead.price ?? '',

      currency: normalizeCurrency(lead.currency),
      vat: lead.vat || i18n.t("common.fields.withoutVat"),
      is_international: Boolean(lead.is_international),
      gracePeriodDays: lead.grace_period_days ?? '',

      driver: lead.raw?.driver?.id || lead.driver?.id || '',
      forwarder: lead.forwarder?.id || '',
      forwarderData: lead.forwarder || null,

      loadingType: getTransportationEditValue(lead.loadingType),
      packagingType: getTransportationEditValue(lead.packagingType),
      compositionType: getTransportationEditValue(lead.compositionType),
      transportType: getTransportationEditValue(lead.transportType),
   };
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

   if (typeof value === 'object') {
      return normalizeLocationValue(value).replace(/\s+/g, ' ');
   }

   return String(value).trim().replace(/\s+/g, ' ');
}

/**
 * Приводит к единому виду ui for типа груза.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCargoTypeForUi(value) {
   const normalizedValue = normalizeText(value);

   return normalizedValue || i18n.t("common.empty.notSpecifiedM");
}

/**
 * Приводит к единому виду полезной нагрузки for типа груза.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCargoTypeForPayload(value) {
   const normalizedValue = normalizeText(value);

   if (!normalizedValue || normalizedValue === 'Не указан') {
      return '';
   }

   return normalizedValue;
}

/**
 * @param {object|string|null|undefined} value
 * @returns {string}
 */
export function normalizeLocationValue(value) {
   if (value === null || value === undefined) {
      return '';
   }

   if (typeof value === 'string') {
      return value.trim();
   }

   if (typeof value === 'number') {
      return String(value);
   }

   if (typeof value === 'object') {
      const preferredKeys = [
         'address',
         'fullAddress',
         'formatted_address',
         'location',
         'name',
         'title',
         'label',
         'value',
         'city',
         'region',
         'country',
      ];

      for (const key of preferredKeys) {
         if (typeof value[key] === 'string' && value[key].trim()) {
            return value[key].trim();
         }
      }

      const parts = [
         value.country,
         value.region,
         value.city,
         value.address,
      ].filter((item) => typeof item === 'string' && item.trim());

      return parts.join(', ');
   }

   return '';
}

/**
 * @param {object|string|number|null|undefined} value
 * @returns {string}
 */
export function normalizePersonValue(value) {
   if (value === null || value === undefined) {
      return i18n.t("common.empty.notSpecifiedM");
   }

   if (typeof value === 'string') {
      return value.trim() || i18n.t("common.empty.notSpecifiedM");
   }

   if (typeof value === 'number') {
      return String(value);
   }

   if (typeof value === 'object') {
      const fio = value.person_fio;
      const phone = value.person_phone;
      const id = value.id;

      if (fio && phone) {
         return `${fio} · ${phone}`;
      }

      if (fio) {
         return fio;
      }

      if (phone) {
         return phone;
      }

      if (id) {
         return id;
      }

      return i18n.t("common.empty.notSpecifiedM");
   }

   return i18n.t("common.empty.notSpecifiedM");
}

/**
 * Приводит к единому виду валюты.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCurrency(value) {
   const currency = normalizeText(value).toUpperCase();

   return currency || 'KZT';
}

/**
 * @param {number|string|null|undefined} value
 * @returns {number|null}
 */
export function normalizeNumber(value) {
   if (value === '' || value === null || value === undefined) {
      return null;
   }

   const numberValue = Number(value);

   return Number.isNaN(numberValue) ? null : numberValue;
}

/**
 * Проверяет changed текста.
 *
 * @param {*} nextValue
 * @param {*} prevValue
 * @returns {boolean}
 */
function hasTextChanged(nextValue, prevValue) {
   return normalizeText(nextValue) !== normalizeText(prevValue);
}

/**
 * Проверяет changed number.
 *
 * @param {*} nextValue
 * @param {*} prevValue
 * @returns {boolean}
 */
function hasNumberChanged(nextValue, prevValue) {
   return normalizeNumber(nextValue) !== normalizeNumber(prevValue);
}

/**
 * Проверяет идентификатора mongo valid.
 *
 * @param {*} value
 * @returns {*}
 */
function isValidMongoId(value) {
   return /^[a-f0-9]{24}$/.test(String(value ?? ''));
}

/**
 * Добавляет changed if поля transportation.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} nextValue
 * @param {*} prevRawValue
 * @returns {void}
 */
function addTransportationFieldIfChanged(
   payload,
   key,
   nextValue,
   prevRawValue,
) {
   const nextPayloadValue = getTransportationPayloadValue(nextValue);
   const prevPayloadValue = getTransportationPayloadValue(prevRawValue);

   if (nextPayloadValue === prevPayloadValue || nextPayloadValue === null) {
      return;
   }

   payload[key] = nextPayloadValue;
}

/**
 * Добавляет changed if текста.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} nextValue
 * @param {*} prevValue
 * @returns {void}
 */
function addTextIfChanged(payload, key, nextValue, prevValue) {
   const normalizedNextValue = normalizeText(nextValue);

   if (!normalizedNextValue) {
      return;
   }

   if (hasTextChanged(nextValue, prevValue)) {
      payload[key] = normalizedNextValue;
   }
}

/**
 * Добавляет changed if number.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} nextValue
 * @param {*} prevValue
 * @returns {void}
 */
function addNumberIfChanged(payload, key, nextValue, prevValue) {
   const normalizedNextValue = normalizeNumber(nextValue);

   if (normalizedNextValue === null) {
      return;
   }

   if (hasNumberChanged(nextValue, prevValue)) {
      payload[key] = normalizedNextValue;
   }
}

/**
 * Приводит к единому виду полезной нагрузки for точки маршрута.
 *
 * @param {*} [waypoint]
 * @returns {object|null}
 */
function normalizeWaypointForPayload(waypoint = {}) {
   const locationData =
      waypoint.location_data && typeof waypoint.location_data === 'object'
         ? waypoint.location_data
         : waypoint;

   const lat = normalizeNumber(waypoint.lat);
   const lon = normalizeNumber(waypoint.lng ?? waypoint.lon);

   if (lat === null || lon === null) {
      return null;
   }

   return {
      country: normalizeText(locationData.country) || null,
      region: normalizeText(locationData.region) || null,
      city: normalizeText(locationData.city) || null,
      address:
         normalizeText(locationData.address) ||
         normalizeText(locationData.label) ||
         normalizeText(waypoint.location) ||
         null,
      lat,
      lon,
      type: waypoint.type || 'check_passes',
   };
}

/**
 * Приводит к единому виду полезной нагрузки for точек маршрута.
 *
 * @param {Array} waypoints
 * @returns {Array}
 */
function normalizeWaypointsForPayload(waypoints) {
   if (!Array.isArray(waypoints)) {
      return [];
   }

   return waypoints.map(normalizeWaypointForPayload).filter(Boolean);
}

/**
 * Вспомогательная функция: equal точек маршрута are.
 *
 * @param {Array} nextWaypoints
 * @param {Array} currentWaypoints
 * @returns {boolean}
 */
function areWaypointsEqual(nextWaypoints, currentWaypoints) {
   return JSON.stringify(nextWaypoints) === JSON.stringify(currentWaypoints);
}

/**
 * Возвращает значения поля location.
 *
 * @param {*} location
 * @param {string} key
 * @returns {*}
 */
function getLocationFieldValue(location, key) {
   if (!location || typeof location !== 'object') {
      return '';
   }

   return normalizeText(location[key]);
}

/**
 * Возвращает data location полезной нагрузки.
 *
 * @param {*} locationData
 * @param {string} fallbackText
 * @returns {object}
 */
function getPayloadLocationData(locationData, fallbackText) {
   const data =
      locationData && typeof locationData === 'object' ? locationData : {};

   const fallback = normalizeText(fallbackText);

   return {
      country: normalizeText(data.country),
      region: normalizeText(data.region),
      city: normalizeText(data.city),
      address:
         normalizeText(data.address) || normalizeText(data.label) || fallback,
   };
}

/**
 * Проверяет changed location маршрута.
 *
 * @param {object} options
 * @returns {*}
 */
function hasRouteLocationChanged({
   nextLocationData,
   nextLat,
   nextLng,
   currentLocation,
}) {
   const fields = ['country', 'region', 'city', 'address'];

   const hasTextChanges = fields.some((field) => {
      return (
         normalizeText(nextLocationData[field]) !==
         getLocationFieldValue(currentLocation, field)
      );
   });

   const currentLat = getLocationCoordinate(currentLocation, [
      'lat',
      'latitude',
   ]);

   const currentLng = getLocationCoordinate(currentLocation, [
      'lng',
      'lon',
      'longitude',
   ]);

   return (
      hasTextChanges ||
      normalizeNumber(nextLat) !== normalizeNumber(currentLat) ||
      normalizeNumber(nextLng) !== normalizeNumber(currentLng)
   );
}

/**
 * Добавляет changed if location маршрута.
 *
 * @param {object} options
 * @returns {void}
 */
function addRouteLocationIfChanged({
   payload,
   prefix,
   text,
   locationData,
   lat,
   lng,
   currentLocation,
}) {
   const nextLocationData = getPayloadLocationData(locationData, text);

   const hasChanged = hasRouteLocationChanged({
      nextLocationData,
      nextLat: lat,
      nextLng: lng,
      currentLocation,
   });

   if (!hasChanged) {
      return;
   }

   if (nextLocationData.country) {
      payload[`${prefix}_country`] = nextLocationData.country;
   }

   if (nextLocationData.region) {
      payload[`${prefix}_region`] = nextLocationData.region;
   }

   if (nextLocationData.city) {
      payload[`${prefix}_city`] = nextLocationData.city;
   }

   if (nextLocationData.address) {
      payload[`${prefix}_address`] = nextLocationData.address;
   }

   const normalizedLat = normalizeNumber(lat);
   const normalizedLng = normalizeNumber(lng);

   if (normalizedLat !== null) {
      payload[`${prefix}_lat`] = normalizedLat;
   }

   if (normalizedLng !== null) {
      payload[`${prefix}_lon`] = normalizedLng;
   }
}

/**
 * Sends only the fields that actually changed: the backend treats every
 * present key as an update, so echoing unchanged values would overwrite
 * concurrent edits.
 *
 * @param {object} editForm
 * @param {object} currentLead
 * @returns {object}
 */
export function mapLeadEditFormToApi(editForm, currentLead) {
   const payload = {};

   const isForwarderCreatedLead = currentLead?.created_by === 'forwarder';

   const nextForwarderId = editForm.forwarder;
   const currentForwarderId = currentLead.forwarder?.id;

   if (
      isValidMongoId(nextForwarderId) &&
      nextForwarderId !== currentForwarderId
   ) {
      payload.forwarder_id = nextForwarderId;
   }

   const nextDriverId = editForm.driver;
   const currentDriverId = currentLead.raw?.driver?.id;

   if (isValidMongoId(nextDriverId) && nextDriverId !== currentDriverId) {
      payload.driver = nextDriverId;
   }

   // ВАЖНО:
   // Не отправляем одно и то же значение одновременно в city и address.
   // Иначе backend склеивает дубли при каждом update.
   addRouteLocationIfChanged({
      payload,
      prefix: 'from',
      text: editForm.fromLocation,
      locationData: editForm.from_location,
      lat: editForm.fromLat,
      lng: editForm.fromLng,
      currentLocation: currentLead.from_location,
   });

   addRouteLocationIfChanged({
      payload,
      prefix: 'to',
      text: editForm.toLocation,
      locationData: editForm.to_location,
      lat: editForm.toLat,
      lng: editForm.toLng,
      currentLocation: currentLead.to_location,
   });

   if (!isForwarderCreatedLead) {
      addNumberIfChanged(payload, 'price', editForm.price, currentLead.price);
   }

   addNumberIfChanged(
      payload,
      'grace_period_days',
      editForm.gracePeriodDays,
      currentLead.grace_period_days,
   );

   const nextCurrency = normalizeCurrency(editForm.currency);
   const prevCurrency = normalizeCurrency(currentLead.currency);

   if (!isForwarderCreatedLead && nextCurrency !== prevCurrency) {
      payload.currency = nextCurrency;
   }

   addTextIfChanged(payload, 'vat', editForm.vat, currentLead.vat);

   const nextIsInternational = Boolean(editForm.is_international);
   const hasInternationalChanged =
      nextIsInternational !== Boolean(currentLead.is_international);

   if (hasInternationalChanged) {
      payload.is_international = nextIsInternational;
   }

   const nextCargos = normalizeCargosForPayload(
      editForm.cargos,
      nextIsInternational,
   );
   const currentCargos = normalizeCargosForPayload(
      currentLead.cargos,
      nextIsInternational,
   );

   // When toggling internationality off, stale tnved_code values already
   // saved on the backend must be re-sent (stripped) in the same request —
   // otherwise the backend still holds cargos with tnved_code and rejects
   // the is_international:false update on its own.
   if (!areCargosEqual(nextCargos, currentCargos) || hasInternationalChanged) {
      payload.cargos = nextCargos;
   }

   const nextWaypoints = normalizeWaypointsForPayload(editForm.waypoints);
   const currentWaypoints = normalizeWaypointsForPayload(currentLead.waypoints);

   if (!areWaypointsEqual(nextWaypoints, currentWaypoints)) {
      payload.waypoints = nextWaypoints;
   }

   const nextPointSchedules = buildPointSchedulesPayload(editForm);

   if (
      havePointSchedulesChanged(
         nextPointSchedules,
         currentLead.point_schedules,
      )
   ) {
      payload.point_schedules = nextPointSchedules;
   }

   addTransportationFieldIfChanged(
      payload,
      leadTransportationFields.loadingType,
      editForm.loadingType,
      currentLead.loadingType,
   );
   addTransportationFieldIfChanged(
      payload,
      leadTransportationFields.packagingType,
      editForm.packagingType,
      currentLead.packagingType,
   );
   addTransportationFieldIfChanged(
      payload,
      leadTransportationFields.compositionType,
      editForm.compositionType,
      currentLead.compositionType,
   );
   addTransportationFieldIfChanged(
      payload,
      leadTransportationFields.transportType,
      editForm.transportType,
      currentLead.transportType,
   );

   return payload;
}
