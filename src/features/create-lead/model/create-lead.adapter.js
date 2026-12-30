import { buildPointSchedulesPayload } from '../lib/point-schedule.helpers';
// buildPointSchedulesPayload — из point-schedule.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import {
    cargoVolumeBackendToM3,
    cargoVolumeM3ToBackend,
    cargoVolumeField,
    leadTransportationFields,
    getTransportationPayloadValue,
} from '../../../widgets/customer-leads/model/lead-transportation.helpers';
// cargoVolumeBackendToM3, cargoVolumeM3ToBackend, cargoVolumeField,
//    leadTransportationFields, getTransportationPayloadValue — из
//    lead-transportation.helpers

/**
 * Проверяет значения.
 *
 * @param {*} value
 * @returns {boolean}
 */
function hasValue(value) {
    return value !== null && value !== undefined && value !== '';
}

/**
 * Преобразует number.
 *
 * @param {*} value
 * @returns {*}
 */
function toNumber(value) {
    if (!hasValue(value)) {
        return null;
    }

    const number = Number(value);

    return Number.isNaN(number) ? null : number;
}

/**
 * @param {number|string|null|undefined} value
 * @returns {number|null}
 */
export function normalizeOptionalPrice(value) {
    if (value === '' || value === null || value === undefined) {
        return null;
    }

    const number = Number(value);

    return Number.isNaN(number) ? null : number;
}

/**
 * Добавляет значения has if.
 *
 * @param {*} target
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function addIfHasValue(target, key, value) {
    if (hasValue(value)) {
        target[key] = value;
    }
}

/**
 * Добавляет значения has if number.
 *
 * @param {*} target
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function addNumberIfHasValue(target, key, value) {
    const number = toNumber(value);

    if (number !== null) {
        target[key] = number;
    }
}

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeText(value) {
    return String(value ?? '').trim();
}

/**
 * Возвращает значения полезной нагрузки location.
 *
 * @param {*} location
 * @param {*} field
 * @param {*} fallback
 * @returns {*}
 */
function getLocationPayloadValue(location, field, fallback) {
    if (!location || typeof location !== 'object') {
        return fallback;
    }

    return normalizeText(location[field]) || fallback;
}

/**
 * Приводит к единому виду значения типа груза.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeCargoTypeValue(value) {
    const normalizedValue = normalizeText(value);

    if (!normalizedValue || normalizedValue === 'Не указан') {
        return '';
    }

    return normalizedValue;
}

/**
 * Преобразует груза api to груза формы.
 *
 * @param {*} [cargo]
 * @returns {*}
 */
function mapFormCargoToApiCargo(cargo = {}) {
    const type = normalizeCargoTypeValue(cargo.type);
    const name = normalizeText(cargo.name);
    const description = normalizeText(
        cargo.description ?? cargo.comment ?? cargo.context,
    );

    const payload = {
        name,
        description: description || null,
        weight_kg: toNumber(cargo.weight_kg),
        cargo_price: toNumber(cargo.cargo_price),
        type: type || null,
        tnved_code: cargo.tnved?.code || null,
    };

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
 * Возвращает грузов формы отфильтрованных.
 *
 * @param {*} form
 * @returns {Array}
 */
function getFilteredFormCargos(form) {
    const sourceCargos = Array.isArray(form.cargos) ? form.cargos : [];

    return sourceCargos.filter((cargo) => hasValue(normalizeText(cargo.name)));
}

/**
 * Возвращает грузов формы нормализованных.
 *
 * @param {*} form
 * @returns {Array}
 */
function getNormalizedFormCargos(form) {
    return getFilteredFormCargos(form).map(mapFormCargoToApiCargo);
}

/**
 * Преобразует груза ui to груза api.
 *
 * @param {*} cargo
 * @param {*} formCargo
 * @returns {object}
 */
function mapApiCargoToUiCargo(cargo, formCargo) {
    const type = normalizeCargoTypeValue(cargo.type) || i18n.t("common.empty.notSpecifiedM");
    const name = normalizeText(cargo.name) || type;

    return {
        name,
        description: cargo.description || '',
        context: cargo.description || '',
        weight_kg: cargo.weight_kg ?? 0,
        cargo_price: cargo.cargo_price ?? null,
        type,
        volume_m3: cargoVolumeBackendToM3(cargo[cargoVolumeField]),
        width_cm: cargo.width_cm ?? null,
        height_cm: cargo.height_cm ?? null,
        length_cm: cargo.length_cm ?? null,
        tnved: formCargo?.tnved ?? null,
    };
}

/**
 * @param {object} form
 * @returns {object}
 */
export function mapCreateLeadFormToApi(form) {
    const fromLocation = normalizeText(form.fromLocation);
    const toLocation = normalizeText(form.toLocation);

    const payload = {
        from_country: getLocationPayloadValue(
            form.from_location,
            'country',
            fromLocation,
        ),
        from_region: getLocationPayloadValue(
            form.from_location,
            'region',
            fromLocation,
        ),
        from_city: getLocationPayloadValue(
            form.from_location,
            'city',
            fromLocation,
        ),
        from_address: form.from_location.address,

        to_country: getLocationPayloadValue(
            form.to_location,
            'country',
            toLocation,
        ),
        to_region: getLocationPayloadValue(
            form.to_location,
            'region',
            toLocation,
        ),
        to_city: getLocationPayloadValue(form.to_location, 'city', toLocation),
        to_address: form.to_location.address,

        currency: form.currency || 'KZT',
        vat: form.vat ? i18n.t("common.fields.withVat") : i18n.t("common.fields.withoutVat"),
        pass_verify: Boolean(form.pass_verify),
        is_international: Boolean(form.is_international),
    };

    addIfHasValue(payload, 'forwarder_id', form.forwarderId);

    addIfHasValue(payload, 'comment', normalizeText(form.comment));

    addNumberIfHasValue(payload, 'from_lat', form.fromLat);
    addNumberIfHasValue(payload, 'from_lon', form.fromLng);
    addNumberIfHasValue(payload, 'to_lat', form.toLat);
    addNumberIfHasValue(payload, 'to_lon', form.toLng);

    const waypoints = getNormalizedWaypoints(form);

    if (waypoints.length) {
        payload.waypoints = waypoints;
    }

    const pointSchedules = buildPointSchedulesPayload(form);

    if (pointSchedules.length) {
        payload.point_schedules = pointSchedules;
    }

    const cargos = getNormalizedFormCargos(form);

    if (cargos.length) {
        payload.cargos = cargos;
    }

    addNumberIfHasValue(payload, 'price', form.price);
    addNumberIfHasValue(payload, 'grace_period_days', form.gracePeriodDays);

    addIfHasValue(
        payload,
        leadTransportationFields.loadingType,
        getTransportationPayloadValue(form.loadingType),
    );
    addIfHasValue(
        payload,
        leadTransportationFields.packagingType,
        getTransportationPayloadValue(form.packagingType),
    );
    addIfHasValue(
        payload,
        leadTransportationFields.compositionType,
        getTransportationPayloadValue(form.compositionType),
    );
    addIfHasValue(
        payload,
        leadTransportationFields.transportType,
        getTransportationPayloadValue(form.transportType),
    );

    return payload;
}

/**
 * @param {object} form
 * @returns {Array<{ name: string, context: string, file: File }>}
 */
export function mapCreateLeadDocumentsToApiDocuments(form) {
    return (form.documents || [])
        .filter((document) => document.file)
        .map((document) => ({
            name: document.name || document.fileName || i18n.t("common.fields.document"),
            context: document.context || '',
            file: document.file,
        }));
}

/**
 * Преобразует api to точки маршрута.
 *
 * @param {*} [waypoint]
 * @returns {object}
 */
function mapWaypointToApi(waypoint = {}) {
    const locationData = waypoint.location_data || {};

    return {
        country: normalizeText(locationData.country) || null,
        region: normalizeText(locationData.region) || null,
        city: normalizeText(locationData.city) || null,
        address:
            normalizeText(locationData.address) ||
            normalizeText(waypoint.location) ||
            null,
        lat: toNumber(waypoint.lat),
        lon: toNumber(waypoint.lng),
        type: waypoint.type || null,
    };
}

/**
 * Возвращает точек маршрута нормализованных.
 *
 * @param {*} form
 * @returns {*}
 */
function getNormalizedWaypoints(form) {
    if (!Array.isArray(form.waypoints)) {
        return [];
    }

    return form.waypoints
        .map(mapWaypointToApi)
        .filter(
            (waypoint) =>
                waypoint.lat !== null &&
                waypoint.lon !== null &&
                Boolean(waypoint.type),
        );
}

/**
 * @param {object} form
 * @param {object|null|undefined} response
 * @returns {object}
 */
export function mapCreatedLeadToUi(form, response) {
    const responseData = response?.data ?? response ?? {};
    const id =
        responseData?.id ??
        responseData?.lead_id ??
        `created-lead-${Date.now()}`;

    const price = normalizeOptionalPrice(form.price);

    const filteredFormCargos = getFilteredFormCargos(form);
    const cargos = filteredFormCargos.map((formCargo) =>
        mapApiCargoToUiCargo(mapFormCargoToApiCargo(formCargo), formCargo),
    );

    const fallbackCargo = {
        name: i18n.t("common.empty.notSpecifiedM"),
        description: '',
        context: '',
        weight_kg: 0,
        type: i18n.t("common.empty.notSpecifiedM"),
        volume_m3: null,
        width_cm: null,
        height_cm: null,
        length_cm: null,
    };

    const firstCargo = cargos[0] ?? fallbackCargo;

    const waypoints = getNormalizedWaypoints(form).map((waypoint, index) => ({
        id: `waypoint-${index}`,
        ...waypoint,
        label: waypoint.address || '',
        lng: waypoint.lon,
        raw: waypoint,
    }));

    return {
        id,
        num: responseData?.num ?? id,

        customer:
            responseData?.customer?.name ||
            responseData?.customer ||
            responseData?.creator?.name ||
            i18n.t("createLead.customer.current"),

        forwarder: form.forwarder ?? {
            id: form.forwarderId || null,
            fullName: i18n.t("common.empty.notSpecifiedM"),
            companyName: '',
            companyBin: '',
            phone: '',
        },

        from_location: form.fromLocation || i18n.t("common.empty.notSpecifiedN"),
        to_location: form.toLocation || i18n.t("common.empty.notSpecifiedN"),

        waypoints,

        price,
        summ: price,
        currency: form.currency || 'KZT',

        status: responseData?.status || 'new',
        is_draft: Boolean(responseData?.is_draft),

        transportation_price: null,
        vat: form.vat ? i18n.t("common.fields.withVat") : i18n.t("common.fields.withoutVat"),
        grace_period_days: toNumber(form.gracePeriodDays),
        gsm: false,
        created_at: responseData?.created_at ?? null,
        updated_at: null,

        cargo: firstCargo,
        cargos,

        driver: i18n.t("common.empty.notAssigned"),

        creator: null,
        person: null,
        files: [],
        agreement: null,
        geows: null,

        loadingType: getTransportationPayloadValue(form.loadingType),
        packagingType: getTransportationPayloadValue(form.packagingType),
        compositionType: getTransportationPayloadValue(form.compositionType),
        transportType: getTransportationPayloadValue(form.transportType),
        gos_number: null,

        raw: {
            ...responseData,
            price,
            cargos,
            cargo: firstCargo,
            route: {
                from: {
                    lat: form.fromLat ? Number(form.fromLat) : null,
                    lng: form.fromLng ? Number(form.fromLng) : null,
                },
                waypoints,
                to: {
                    lat: form.toLat ? Number(form.toLat) : null,
                    lng: form.toLng ? Number(form.toLng) : null,
                },
            },
        },
    };
}
