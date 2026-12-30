import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import { useParams } from 'react-router-dom';
// react-router-dom: useParams — навигация и параметры маршрута

import { useFactoringsContext } from '../../model/useFactoringsContext';
// useFactoringsContext — хук с логикой этого экрана

/**
 * Возвращает pathname from идентификатора факторинга.
 *
 * @param {string} pathname
 * @returns {*}
 */
function getFactoringIdFromPathname(pathname) {
    const match = String(pathname).match(/\/customer\/factorings\/([^/?#]+)/);

    return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/**
 * Компонент маршрута подробностей факторинга.
 * @returns {JSX.Element}
 */
export function FactoringDetailsRouteSync() {
    const { factoringId: paramsFactoringId } = useParams();
    const { openFactoringDetails } = useFactoringsContext();

    const lastSyncedFactoringIdRef = useRef(null);

    const routeFactoringId =
        paramsFactoringId ||
        getFactoringIdFromPathname(window.location.pathname);

    useEffect(() => {
        if (!routeFactoringId) {
            lastSyncedFactoringIdRef.current = null;
            return;
        }

        if (
            String(lastSyncedFactoringIdRef.current) ===
            String(routeFactoringId)
        ) {
            return;
        }

        lastSyncedFactoringIdRef.current = routeFactoringId;

        openFactoringDetails({
            id: routeFactoringId,
        });
    }, [routeFactoringId, openFactoringDetails]);

    return null;
}
