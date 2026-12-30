import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// React: useCallback, useEffect, useMemo, useRef, useState — локальное состояние, эффекты
//    и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { TendersContext } from "./TendersContext";
// TendersContext — дочерний компонент
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import {
  acceptTenderBet,
  addTenderParticipant,
  cancelCustomerTender,
  createCustomerTender,
  deleteTenderParticipant,
  fetchCustomerTenderById,
  fetchCustomerTenders,
  fetchTenderLeadFiles,
  startCustomerTender,
  updateCustomerTender,
} from "../api/tender.api";
// acceptTenderBet, addTenderParticipant, cancelCustomerTender, createCustomerTender,
//    deleteTenderParticipant, fetchCustomerTenderById, fetchCustomerTenders,
//    fetchTenderLeadFiles, startCustomerTender, updateCustomerTender — запросы к API
import {
  mapTenderFromApi,
  mapTenderLeadDocumentsResponseFromApi,
  mapTendersListFromApi,
} from "./tender.adapter";
// mapTenderFromApi, mapTenderLeadDocumentsResponseFromApi, mapTendersListFromApi —
//    приведение ответа API к модели
import {
  notificationDomainEventNames,
  subscribeToNotificationDomainEvent,
} from "../../../shared/model/notification-domain-events";
// notificationDomainEventNames, subscribeToNotificationDomainEvent — из
//    notification-domain-events
import { ALL_TENDER_STATUSES_VALUE } from "./tenders-url-params";
// ALL_TENDER_STATUSES_VALUE — из tenders-url-params

const DEFAULT_PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 450;

/**
 * Провайдер контекста тендеров.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.initialPublicationType="all"]
 * @param {number} [props.initialPerPage=DEFAULT_PER_PAGE]
 * @param {string} [props.initialStatus]
 * @returns {JSX.Element}
 */
export function TendersProvider({
  children,
  initialPublicationType = "all",
  initialPerPage = DEFAULT_PER_PAGE,
  initialStatus = ALL_TENDER_STATUSES_VALUE,
}) {
  const { t } = useTranslation();

  const [tenders, setTenders] = useState([]);
  const [openTender, setOpenTender] = useState(null);

  const activeTenderIdRef = useRef(null);

  const isTenderDetailsActive = useCallback(
    (tenderId) =>
      activeTenderIdRef.current !== null &&
      String(activeTenderIdRef.current) === String(tenderId),
    [],
  );

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(initialPerPage);
  const [status, setStatus] = useState(initialStatus);
  const [publicationType, setPublicationType] = useState(
    initialPublicationType,
  );
  const [count, setCount] = useState(0);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const loadTenders = useCallback(
    async ({ withLoader = true } = {}) => {
      try {
        if (withLoader) {
          setIsLoading(true);
        }

        setError("");

        const response = await fetchCustomerTenders({
          page,
          limit: perPage,
          status,
          publicationType,
          search: debouncedSearch,
        });

        const mappedResponse = mapTendersListFromApi(response);

        setTenders(mappedResponse.tenders);
        setCount(mappedResponse.count);
        setPerPage(mappedResponse.perPage);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            error.message ||
            t("tenders.loadFailed"),
        );
      } finally {
        if (withLoader) {
          setIsLoading(false);
        }
      }
    },
    [page, perPage, status, publicationType, debouncedSearch, t],
  );

  const loadTenderDetailsWithFiles = useCallback(async (tenderId) => {
    const tender = await fetchCustomerTenderById(tenderId);

    if (!tender?.lead?.id) {
      return tender;
    }

    try {
      const filesResponse = await fetchTenderLeadFiles(tender.lead.id);
      const documents = mapTenderLeadDocumentsResponseFromApi(filesResponse);

      return {
        ...tender,
        lead: {
          ...tender.lead,
          documents,
          files: documents,
        },
      };
    } catch (error) {
      console.error("Не удалось загрузить файлы заказа:", error);

      return {
        ...tender,
        lead: {
          ...tender.lead,
          documents: [],
          files: [],
        },
      };
    }
  }, []);

  const refreshTenderDetails = useCallback(
    async (tenderId) => {
      const response = await loadTenderDetailsWithFiles(tenderId);
      const mappedTender = mapTenderFromApi(response);

      if (isTenderDetailsActive(tenderId)) {
        setOpenTender(mappedTender);
      }

      return mappedTender;
    },
    [loadTenderDetailsWithFiles, isTenderDetailsActive],
  );

  const createTender = useCallback(async (payload) => {
    return createCustomerTender(payload);
  }, []);

  const addParticipant = useCallback(async (tenderId, participantId) => {
    return addTenderParticipant(tenderId, participantId);
  }, []);

  const addParticipantsToTender = useCallback(
    async (tenderId, participantIds) => {
      const uniqueParticipantIds = [...new Set(participantIds)].filter(Boolean);

      if (!tenderId || uniqueParticipantIds.length === 0) {
        return;
      }

      await Promise.all(
        uniqueParticipantIds.map((participantId) =>
          addTenderParticipant(tenderId, participantId),
        ),
      );

      await refreshTenderDetails(tenderId);
      await loadTenders();
    },
    [refreshTenderDetails, loadTenders],
  );

  const openTenderDetails = useCallback(
    async (tender) => {
      if (!tender?.id) {
        return;
      }

      activeTenderIdRef.current = tender.id;

      try {
        setOpenTender(tender);
        setIsDetailsLoading(true);
        setDetailsError("");

        const response = await loadTenderDetailsWithFiles(tender.id);
        const mappedTender = mapTenderFromApi(response);

        if (!isTenderDetailsActive(tender.id)) {
          return;
        }

        setOpenTender(mappedTender);
      } catch (error) {
        if (!isTenderDetailsActive(tender.id)) {
          return;
        }

        setDetailsError(
          error.response?.data?.message ||
            error.message ||
            t("tenders.details.loadFailed"),
        );
      } finally {
        if (isTenderDetailsActive(tender.id)) {
          setIsDetailsLoading(false);
        }
      }
    },
    [loadTenderDetailsWithFiles, isTenderDetailsActive, t],
  );

  const closeTenderDetails = useCallback(async () => {
    activeTenderIdRef.current = null;

    setOpenTender(null);
    setDetailsError("");
    setIsDetailsLoading(false);
  }, []);

  const cancelTender = useCallback(
    async (tenderId) => {
      await cancelCustomerTender(tenderId);

      const response = await fetchCustomerTenderById(tenderId);
      const mappedTender = mapTenderFromApi(response);

      if (isTenderDetailsActive(tenderId)) {
        setOpenTender(mappedTender);
      }

      await loadTenders();
    },
    [loadTenders, isTenderDetailsActive],
  );

  const startTender = useCallback(
    async (tenderId) => {
      await startCustomerTender(tenderId);
      await refreshTenderDetails(tenderId);
      await loadTenders();
    },
    [refreshTenderDetails, loadTenders],
  );

  const updateTender = useCallback(
    async (tenderId, payload) => {
      await updateCustomerTender(tenderId, payload);
      await refreshTenderDetails(tenderId);
      await loadTenders();
    },
    [refreshTenderDetails, loadTenders],
  );

  const acceptBet = useCallback(
    async (tenderId, betIndex) => {
      await acceptTenderBet(tenderId, betIndex);
      await refreshTenderDetails(tenderId);
      await loadTenders();
    },
    [refreshTenderDetails, loadTenders],
  );

  const removeParticipant = useCallback(
    async (tenderId, participantIndex) => {
      await deleteTenderParticipant(tenderId, participantIndex);
      await refreshTenderDetails(tenderId);
      await loadTenders();
    },
    [refreshTenderDetails, loadTenders],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [search]);

  useEffect(() => {
    loadTenders({ withLoader: true });
  }, [loadTenders]);

  useEffect(() => {
    return subscribeToNotificationDomainEvent(
      notificationDomainEventNames.tendersChanged,
      () => {
        loadTenders({ withLoader: false });

        if (openTender?.id) {
          refreshTenderDetails(openTender.id).catch((error) => {
            console.error(
              "Не удалось обновить детали аукциона после уведомления:",
              error,
            );
          });
        }
      },
    );
  }, [loadTenders, openTender?.id, refreshTenderDetails]);

  const value = useMemo(
    () => ({
      tenders,
      openTender,
      setOpenTender,
      openTenderDetails,
      closeTenderDetails,

      page,
      setPage,
      perPage,
      setPerPage,
      status,
      setStatus,
      publicationType,
      setPublicationType,
      count,

      search,
      setSearch,

      isLoading,
      error,

      createTender,
      addParticipant,
      addParticipantsToTender,
      acceptBet,
      removeParticipant,

      addTenderParticipant,
      createCustomerTender,

      refreshTenderDetails,
      isDetailsLoading,
      detailsError,

      startTender,
      updateTender,

      reloadTenders: loadTenders,
      cancelTender,
    }),
    [
      tenders,
      openTender,
      openTenderDetails,
      closeTenderDetails,
      page,
      perPage,
      status,
      publicationType,
      count,
      search,
      isLoading,
      error,
      startTender,
      updateTender,
      isDetailsLoading,
      detailsError,
      loadTenders,
      cancelTender,
      createTender,
      addParticipant,
      addParticipantsToTender,
      acceptBet,
      refreshTenderDetails,
      removeParticipant,
    ],
  );

  return (
    <TendersContext.Provider value={value}>{children}</TendersContext.Provider>
  );
}

TendersProvider.propTypes = {
  children: PropTypes.node.isRequired,
  initialPublicationType: PropTypes.string,
  initialPerPage: PropTypes.number,
  initialStatus: PropTypes.string,
};
