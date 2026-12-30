export const PROFILE_PHOTO_UPDATED_EVENT = 'customer-profile-photo-updated';

/**
 * @param {string} photoUrl
 * @returns {void}
 */
export function notifyProfilePhotoUpdated(photoUrl) {
    window.dispatchEvent(
        new CustomEvent(PROFILE_PHOTO_UPDATED_EVENT, {
            detail: {
                photoUrl,
            },
        }),
    );
}

/**
 * @param {object|null|undefined} response
 * @param {string} [fallback]
 * @returns {string}
 */
export function getAvatarFromUploadResponse(response, fallback = '') {
    return (
        response?.avatar ||
        response?.url ||
        response?.data?.avatar ||
        response?.data?.url ||
        fallback
    );
}
