import { useCallback, useMemo, useState } from 'react';
// React: useCallback, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import i18n from '../../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { fetchForwardersApi } from '../../../../../features/create-lead/api/forwarders.api';
// fetchForwardersApi — запросы к API
import { FORWARDERS_PER_PAGE } from '../../../../customer-forwarders/model/forwarders.helpers';
// FORWARDERS_PER_PAGE — из forwarders.helpers
import {
    filterForwardersLocally,
    getParticipantForwarderId,
    normalizeForwardersOptions,
} from './tender-participants.helpers';
// filterForwardersLocally, getParticipantForwarderId, normalizeForwardersOptions — из
//    tender-participants.helpers

/**
 * @param {{ participants?: object[], selectedForwarders?: object[], inputValue?: string }} input
 * @returns {{ forwarderOptions: object[], isForwardersLoaded: boolean, isForwardersLoading: boolean, searchError: string, setSearchError: (message: string) => void, loadForwarders: (...args: any[]) => Promise<void> }}
 */
export function useTenderParticipantForwarders({
    participants = [],
    selectedForwarders = [],
    inputValue = '',
}) {
    const [forwarders, setForwarders] = useState([]);
    const [isForwardersLoaded, setIsForwardersLoaded] = useState(false);
    const [isForwardersLoading, setIsForwardersLoading] = useState(false);
    const [searchError, setSearchError] = useState('');

    const loadForwarders = useCallback(async () => {
        if (isForwardersLoaded || isForwardersLoading) {
            return;
        }

        try {
            setIsForwardersLoading(true);
            setSearchError('');

            const response = await fetchForwardersApi({
                page: 1,
                perPage: FORWARDERS_PER_PAGE,
            });

            setForwarders(normalizeForwardersOptions(response));
            setIsForwardersLoaded(true);
        } catch (error) {
            setForwarders([]);
            setSearchError(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    error.message ||
                    i18n.t("common.forwarderPicker.loadFailed"),
            );
        } finally {
            setIsForwardersLoading(false);
        }
    }, [isForwardersLoaded, isForwardersLoading]);

    const existingParticipantIds = useMemo(() => {
        return new Set(
            participants
                .map((participant) => getParticipantForwarderId(participant))
                .filter(Boolean)
                .map(String),
        );
    }, [participants]);

    const filteredForwarders = useMemo(() => {
        return filterForwardersLocally(forwarders, inputValue);
    }, [forwarders, inputValue]);

    const forwarderOptions = useMemo(() => {
        const selectedIds = new Set(
            selectedForwarders
                .map((forwarder) => forwarder?.id)
                .filter(Boolean)
                .map(String),
        );

        return filteredForwarders.filter((forwarder) => {
            const forwarderId = forwarder?.id ? String(forwarder.id) : '';

            if (!forwarderId) {
                return false;
            }

            if (existingParticipantIds.has(forwarderId)) {
                return false;
            }

            if (selectedIds.has(forwarderId)) {
                return false;
            }

            return true;
        });
    }, [filteredForwarders, selectedForwarders, existingParticipantIds]);

    return {
        forwarderOptions,
        isForwardersLoaded,
        isForwardersLoading,
        searchError,
        setSearchError,
        loadForwarders,
    };
}
