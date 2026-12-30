import { formatDateToTenderApiDateTime } from '../../../widgets/customer-tenders/model/tender.helpers';
// formatDateToTenderApiDateTime — из tender.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

/**
 * Walks a dotted path such as `waypoints.0.startAt` into the form object.
 *
 * @param {object} form
 * @param {string} fieldPath
 * @returns {any}
 */
export function getFormFieldValue(form, fieldPath) {
    return fieldPath
        .split('.')
        .reduce((value, key) => (value == null ? value : value[key]), form);
}

/**
 * @param {object[]} waypoints
 * @returns {object[]}
 */
export function buildPointScheduleFields(waypoints) {
    return [
        { startField: 'fromStartAt', endField: 'fromEndAt' },
        ...waypoints.map((_, index) => ({
            startField: `waypoints.${index}.startAt`,
            endField: `waypoints.${index}.endAt`,
        })),
        { startField: 'toStartAt', endField: 'toEndAt' },
    ];
}

/**
 * Приводит к единому виду даты расписания.
 *
 * @param {*} value
 * @returns {boolean}
 */
function normalizeScheduleDate(value) {
    return typeof value === 'string' && value.trim() ? value.trim() : '';
}

/**
 * @param {object} form
 * @returns {Array<{ point_index: number, start_at?: string, end_at?: string }>}
 */
export function buildPointSchedulesPayload(form) {
    const waypoints = Array.isArray(form.waypoints) ? form.waypoints : [];
    const points = buildPointScheduleFields(waypoints);

    return points
        .map((point, index) => {
            const schedule = { point_index: index };

            const startAt = normalizeScheduleDate(
                getFormFieldValue(form, point.startField),
            );
            const endAt = normalizeScheduleDate(
                getFormFieldValue(form, point.endField),
            );

            if (startAt) {
                schedule.start_at = startAt;
            }

            if (endAt) {
                schedule.end_at = endAt;
            }

            return schedule;
        })
        .filter((schedule) => schedule.start_at || schedule.end_at);
}

/**
 * @param {object|null|undefined} waypoint
 * @returns {boolean}
 */
export function hasWaypointCoordinates(waypoint) {
    return (
        waypoint?.lat !== '' &&
        waypoint?.lat !== null &&
        waypoint?.lat !== undefined &&
        waypoint?.lng !== '' &&
        waypoint?.lng !== null &&
        waypoint?.lng !== undefined
    );
}

/**
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @param {'startField'|'endField'} role
 * @returns {number}
 */
export function getPointScheduleIndex(pointScheduleFields, fieldName, role) {
    return pointScheduleFields.findIndex((point) => point[role] === fieldName);
}

/**
 * @param {object} form
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {string|undefined}
 */
export function getStartAtMin(form, pointScheduleFields, fieldName) {
    const pointIndex = getPointScheduleIndex(
        pointScheduleFields,
        fieldName,
        'startField',
    );

    if (pointIndex <= 0) {
        return undefined;
    }

    const previousEndField = pointScheduleFields[pointIndex - 1].endField;

    return getFormFieldValue(form, previousEndField) || undefined;
}

/**
 * @param {object} form
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {string|undefined}
 */
export function getEndAtMin(form, pointScheduleFields, fieldName) {
    const pointIndex = getPointScheduleIndex(
        pointScheduleFields,
        fieldName,
        'endField',
    );

    if (pointIndex === -1) {
        return undefined;
    }

    const ownStartField = pointScheduleFields[pointIndex].startField;

    return getFormFieldValue(form, ownStartField) || undefined;
}

/**
 * @returns {string}
 */
export function getTodayDateInputValue() {
    return formatDateToTenderApiDateTime(new Date()).split(' ')[0];
}

/**
 * @param {string} value
 * @returns {true|string}
 */
export function validateNotBeforeToday(value) {
    if (!value) {
        return true;
    }

    return (
        value >= getTodayDateInputValue() ||
        i18n.t("validation.dateNotInPast")
    );
}

/**
 * @param {object} form
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {(value: string) => true|string}
 */
export function validateStartAtChain(form, pointScheduleFields, fieldName) {
    return (value) => {
        const pointIndex = getPointScheduleIndex(
            pointScheduleFields,
            fieldName,
            'startField',
        );

        if (pointIndex <= 0) {
            return true;
        }

        const previousEndField = pointScheduleFields[pointIndex - 1].endField;
        const previousEndValue = getFormFieldValue(form, previousEndField);

        if (!previousEndValue || !value) {
            return true;
        }

        return (
            value >= previousEndValue ||
            i18n.t("route.validation.startBeforePrevEnd")
        );
    };
}

/**
 * @param {object} form
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {(value: string) => true|string}
 */
export function validateEndAtOwnStart(form, pointScheduleFields, fieldName) {
    return (value) => {
        const pointIndex = getPointScheduleIndex(
            pointScheduleFields,
            fieldName,
            'endField',
        );

        if (pointIndex === -1) {
            return true;
        }

        const ownStartField = pointScheduleFields[pointIndex].startField;
        const ownStartValue = getFormFieldValue(form, ownStartField);

        if (!ownStartValue || !value) {
            return true;
        }

        return (
            value >= ownStartValue ||
            i18n.t("route.validation.endBeforeStart")
        );
    };
}

/**
 * @param {object[]} pointScheduleFields
 * @returns {string[]}
 */
export function getPointScheduleFieldOrder(pointScheduleFields) {
    return pointScheduleFields.flatMap((point) => [
        point.startField,
        point.endField,
    ]);
}

/**
 * @param {object} form
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {boolean}
 */
export function isDateFieldDisabled(form, pointScheduleFields, fieldName) {
    const fieldOrder = getPointScheduleFieldOrder(pointScheduleFields);
    const fieldIndex = fieldOrder.indexOf(fieldName);

    if (fieldIndex <= 0) {
        return false;
    }

    return fieldOrder
        .slice(0, fieldIndex)
        .some((precedingField) => !getFormFieldValue(form, precedingField));
}

/**
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {string|null}
 */
export function getStartAtChangeDependentField(pointScheduleFields, fieldName) {
    const pointIndex = getPointScheduleIndex(
        pointScheduleFields,
        fieldName,
        'startField',
    );

    return pointIndex !== -1 ? pointScheduleFields[pointIndex].endField : null;
}

/**
 * @param {object[]} pointScheduleFields
 * @param {string} fieldName
 * @returns {string|null}
 */
export function getEndAtChangeDependentField(pointScheduleFields, fieldName) {
    const pointIndex = getPointScheduleIndex(
        pointScheduleFields,
        fieldName,
        'endField',
    );

    return pointIndex !== -1 && pointScheduleFields[pointIndex + 1]
        ? pointScheduleFields[pointIndex + 1].startField
        : null;
}

/**
 * @param {object[]|null|undefined} pointSchedules
 * @param {number} pointIndex
 * @returns {object|null}
 */
export function getPointScheduleByIndex(pointSchedules, pointIndex) {
    if (!Array.isArray(pointSchedules)) {
        return null;
    }

    return (
        pointSchedules.find(
            (schedule) => schedule?.point_index === pointIndex,
        ) || null
    );
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function getScheduleDateOnly(value) {
    if (!value || typeof value !== 'string') {
        return '';
    }

    return value.split(' ')[0];
}

/**
 * Приводит к единому виду сравнения for расписания точки.
 *
 * @param {*} schedule
 * @returns {object}
 */
function normalizePointScheduleForCompare(schedule) {
    return {
        point_index: schedule?.point_index ?? null,
        start_at: getScheduleDateOnly(schedule?.start_at) || null,
        end_at: getScheduleDateOnly(schedule?.end_at) || null,
    };
}

/**
 * @param {object[]|null|undefined} nextSchedules
 * @param {object[]|null|undefined} currentSchedules
 * @returns {boolean}
 */
export function havePointSchedulesChanged(nextSchedules, currentSchedules) {
    const next = (Array.isArray(nextSchedules) ? nextSchedules : [])
        .map(normalizePointScheduleForCompare)
        .sort((a, b) => a.point_index - b.point_index);

    const current = (Array.isArray(currentSchedules) ? currentSchedules : [])
        .map(normalizePointScheduleForCompare)
        .sort((a, b) => a.point_index - b.point_index);

    return JSON.stringify(next) !== JSON.stringify(current);
}
