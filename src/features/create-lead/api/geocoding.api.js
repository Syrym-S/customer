import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import {
    formatCoordinatesLabel,
    formatNominatimAddress,
} from '../lib/geocoding.helpers';
// formatCoordinatesLabel, formatNominatimAddress — из geocoding.helpers

/**
 * Возвращает языка geocoding.
 *
 * @returns {*}
 */
function getGeocodingLanguage() {
    return i18n.resolvedLanguage || i18n.language || 'ru';
}

/**
 * @param {number} lat
 * @param {number} lng
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<object>}
 */
export async function reverseGeocode(lat, lng, options = {}) {
    try {
        const url = new URL('https://nominatim.openstreetmap.org/reverse');

        url.searchParams.set('format', 'jsonv2');
        url.searchParams.set('lat', lat);
        url.searchParams.set('lon', lng);
        url.searchParams.set('addressdetails', '1');
        url.searchParams.set('accept-language', getGeocodingLanguage());

        const response = await fetch(url.toString(), {
            signal: options.signal,
        });

        if (!response.ok) {
            throw new Error('Reverse geocoding failed');
        }

        const data = await response.json();

        return formatNominatimAddress(data);
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error;
        }

        console.error(error);

        const fallbackAddress = formatCoordinatesLabel(lat, lng);

        return {
            country: '',
            region: '',
            city: '',
            address: fallbackAddress,
            label: fallbackAddress,
        };
    }
}

/**
 * @param {string|null|undefined} query
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<Array<object & { lat: number, lng: number }>>}
 */
export async function searchGeocode(query, options = {}) {
    const trimmedQuery = String(query ?? '').trim();

    if (trimmedQuery.length < 2) {
        return [];
    }

    try {
        const url = new URL('https://nominatim.openstreetmap.org/search');

        url.searchParams.set('format', 'jsonv2');
        url.searchParams.set('q', trimmedQuery);
        url.searchParams.set('addressdetails', '1');
        url.searchParams.set('limit', '8');
        url.searchParams.set('accept-language', getGeocodingLanguage());

        const response = await fetch(url.toString(), {
            signal: options.signal,
        });

        if (!response.ok) {
            throw new Error('Geocoding search failed');
        }

        const data = await response.json();

        return data
            .map((item) => {
                const location = formatNominatimAddress(item);

                return {
                    ...location,
                    lat: Number(item.lat),
                    lng: Number(item.lon),
                };
            })
            .filter(
                (item) =>
                    Number.isFinite(item.lat) && Number.isFinite(item.lng),
            );
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error;
        }

        console.error(error);

        return [];
    }
}
