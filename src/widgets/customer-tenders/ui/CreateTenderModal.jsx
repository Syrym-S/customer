import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
// MUI: Alert, Autocomplete, Box, Button, Checkbox, Chip, DialogActions, DialogContent,
//    DialogContentText, DialogTitle, FormControlLabel, Stack, TextField, Typography —
//    готовые элементы вёрстки
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import { useTendersContext } from "../model/useTendersContext";
// useTendersContext — хук с логикой этого экрана
import { useCallback, useEffect, useMemo, useState } from "react";
// React: useCallback, useEffect, useMemo, useState — локальное состояние, эффекты и
//    мемоизация компонента
import { searchTenderLeadsApi } from "../api/tender.api";
// searchTenderLeadsApi — запросы к API
import { HistoryOption } from "../../../shared/ui/HistoryOption";
// HistoryOption — дочерний компонент
import { renderHistoryGroup } from "../../../shared/ui/renderHistoryGroup";
// renderHistoryGroup — вспомогательная функция модуля
import { searchHistoryBuckets } from "../../../shared/lib/search-history.storage";
// searchHistoryBuckets — из search-history.storage
import { useSearchHistory } from "../../../shared/lib/useSearchHistory";
// useSearchHistory — хук с логикой этого экрана
import { formatDateToTenderApiDateTime } from "../model/tender.helpers";
// formatDateToTenderApiDateTime — из tender.helpers
import { fetchForwardersApi } from "../../../features/create-lead/api/forwarders.api";
// fetchForwardersApi — запросы к API
import { FORWARDERS_PER_PAGE } from "../../customer-forwarders/model/forwarders.helpers";
// FORWARDERS_PER_PAGE — из forwarders.helpers
import { TenderLeadOption } from "./TenderLeadOption";
// TenderLeadOption — дочерний компонент
import { formatAmount } from "../../../shared/helpers/currency-format.helpers";
// formatAmount — из currency-format.helpers
import { AppDialog } from "../../../shared/ui/AppDialog";
// AppDialog — дочерний компонент

// A tender must be published at least this far in the future — gives a
// safety buffer against the few seconds between picking "now" and actually
// hitting submit, which previously could trip the backend's "must be in the
// present or future" (Almaty-time) validation on a near-miss.
const PUBLICATION_LEAD_TIME_MS = 5 * 60 * 1000;

const MIN_LEAD_QUERY_LENGTH = 2;

// "Дата окончания" must be at least this far after "Дата публикации".
const MIN_GAP_AFTER_PUBLICATION_MS = 30 * 60 * 1000;

// NOTE on timezones: everything below compares and offsets plain JS Date
// instants (ms since epoch), which is timezone-independent by
// construction — "5 minutes from now" or "is this before that" doesn't
// depend on which zone you're framing it in, only actual duration math
// does. The one place a timezone actually matters is turning an instant
// into the "YYYY-MM-DD HH:mm:ss" string the backend expects, which is
// Asia/Almaty wall-clock time — that conversion already happens in
// formatDateTimeForTenderApi below (via formatDateToTenderApiDateTime) and
// is untouched here.

/**
 * Вспомогательная функция: part даты pad.
 *
 * @param {*} value
 * @returns {string}
 */
function padDatePart(value) {
  return String(value).padStart(2, "0");
}

/**
 * Форматирует для показа значения локального time даты.
 *
 * @param {*} date
 * @returns {string}
 */
function formatDateTimeLocalValue(date) {
  const year = date.getFullYear();
  const month = padDatePart(date.getMonth() + 1);
  const day = padDatePart(date.getDate());
  const hours = padDatePart(date.getHours());
  const minutes = padDatePart(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Возвращает time даты end тендера default.
 *
 * @param {*} notBeforeDate
 * @returns {*}
 */
function getDefaultTenderEndDateTime(notBeforeDate) {
  const date = new Date();

  date.setHours(date.getHours() + 1);

  if (
    date.getMinutes() > 0 ||
    date.getSeconds() > 0 ||
    date.getMilliseconds() > 0
  ) {
    date.setHours(date.getHours() + 1);
  }

  date.setMinutes(0, 0, 0);

  const minEndDate = new Date(
    notBeforeDate.getTime() + MIN_GAP_AFTER_PUBLICATION_MS,
  );

  return formatDateTimeLocalValue(date < minEndDate ? minEndDate : date);
}

/**
 * Создаёт формы начального.
 *
 * @returns {object}
 */
function createInitialForm() {
  const publicationDate = new Date(Date.now() + PUBLICATION_LEAD_TIME_MS);

  return {
    name: "",
    publicationDateTime: formatDateTimeLocalValue(publicationDate),
    endDateTime: getDefaultTenderEndDateTime(publicationDate),
    isPublic: true,
    maxParticipants: 0,
    startAfterCreate: false,
  };
}

// A datetime-local input's value (e.g. "2026-09-08T19:00") has no timezone
// designator, so `new Date(value)` correctly parses it as the user's local
// time, giving us the correct absolute instant. From there,
// formatDateToTenderApiDateTime (tender.helpers.js) re-expresses that same
// instant as Asia/Almaty wall-clock time — NOT UTC — since that's what the
// backend actually validates against (see the comment there for why).
/**
 * Форматирует для показа api тендера for time даты.
 *
 * @param {*} value
 * @returns {*}
 */
function formatDateTimeForTenderApi(value) {
  if (!value) {
    return "";
  }

  return formatDateToTenderApiDateTime(new Date(value));
}

/**
 * Форматирует для показа money.
 *
 * @param {*} value
 * @returns {*}
 */
function formatMoney(value) {
  const formattedAmount = formatAmount(value);

  if (!formattedAmount) {
    return i18n.t("common.empty.priceNotSpecified");
  }

  return `${formattedAmount} KZT`;
}

/**
 * Возвращает подписи варианта заказа.
 *
 * @param {*} option
 * @returns {*}
 */
function getLeadOptionLabel(option) {
  return option?.label || option?.title || option?.id || "";
}

/**
 * Приводит к единому виду варианта экспедитора.
 *
 * @param {*} forwarder
 * @returns {object|null}
 */
function normalizeForwarderOption(forwarder) {
  if (!forwarder) {
    return null;
  }

  return {
    id: forwarder.id,

    fullName: forwarder.person_fio || i18n.t("common.empty.noName"),

    iin: forwarder.person_iin || "",

    companyName: forwarder.company_name || i18n.t("common.empty.noCompany"),

    companyBin: forwarder.company_bin || "",

    phone: forwarder.person_phone || "",

    raw: forwarder.raw || forwarder,
  };
}

/**
 * Возвращает ответа API from экспедиторов.
 *
 * @param {*} response
 * @returns {*}
 */
function getForwardersFromResponse(response) {
  if (Array.isArray(response)) {
    return response;
  }

  return Array.isArray(response?.results) ? response.results : [];
}

/**
 * Приводит к единому виду вариантов экспедиторов.
 *
 * @param {*} response
 * @returns {*}
 */
function normalizeForwardersOptions(response) {
  return getForwardersFromResponse(response)
    .map(normalizeForwarderOption)
    .filter((forwarder) => forwarder?.id);
}

/**
 * Возвращает текста поиска экспедитора.
 *
 * @param {*} forwarder
 * @returns {Array}
 */
function getForwarderSearchText(forwarder) {
  return [
    forwarder.fullName,
    forwarder.companyName,
    forwarder.companyBin,
    forwarder.iin,
    forwarder.phone,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/**
 * Отбирает locally экспедиторов.
 *
 * @param {*} forwarders
 * @param {string} query
 * @returns {*}
 */
function filterForwardersLocally(forwarders, query) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return forwarders;
  }

  return forwarders.filter((forwarder) =>
    getForwarderSearchText(forwarder).includes(normalizedQuery),
  );
}

/**
 * Модальное окно тендера.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {Function} props.onClose
 * @returns {JSX.Element}
 */
export function CreateTenderModal({ open, onClose }) {
  const { t } = useTranslation();

  const { createTender, reloadTenders, startTender } = useTendersContext();

  const [form, setForm] = useState(() => createInitialForm());

  const [leadInputValue, setLeadInputValue] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const [pendingLead, setPendingLead] = useState(null);
  const [isLeadConfirmOpen, setIsLeadConfirmOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [isLeadsLoading, setIsLeadsLoading] = useState(false);
  const [leadsSearchError, setLeadsSearchError] = useState("");

  const [selectedForwarders, setSelectedForwarders] = useState([]);
  const [forwarderInputValue, setForwarderInputValue] = useState("");
  const [allForwarders, setAllForwarders] = useState([]);
  const [isForwardersLoaded, setIsForwardersLoaded] = useState(false);
  const [isForwardersLoading, setIsForwardersLoading] = useState(false);
  const [forwardersSearchError, setForwardersSearchError] = useState("");

  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    history: leadHistory,
    refreshHistory: refreshLeadHistory,
    commitHistoryEntry: commitLeadHistoryEntry,
    removeHistoryEntry: removeLeadHistoryEntry,
  } = useSearchHistory(searchHistoryBuckets.LEAD_PICKER);

  const isLeadHistoryVisible =
    leadInputValue.trim().length < MIN_LEAD_QUERY_LENGTH;

  const leadOptions = useMemo(() => {
    if (isLeadHistoryVisible) {
      return leadHistory.map((query) => ({ historyQuery: query }));
    }

    if (selectedLead && !leads.some((lead) => lead.id === selectedLead.id)) {
      return [selectedLead, ...leads];
    }

    return leads;
  }, [isLeadHistoryVisible, leadHistory, leads, selectedLead]);

  const loadForwarders = useCallback(async () => {
    if (form.isPublic || isForwardersLoaded || isForwardersLoading) {
      return;
    }

    try {
      setIsForwardersLoading(true);
      setForwardersSearchError("");

      const response = await fetchForwardersApi({
        page: 1,
        perPage: FORWARDERS_PER_PAGE,
      });

      setAllForwarders(normalizeForwardersOptions(response));
      setIsForwardersLoaded(true);
    } catch (error) {
      setForwardersSearchError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          t("common.forwarderPicker.loadFailed"),
      );

      setAllForwarders([]);
    } finally {
      setIsForwardersLoading(false);
    }
  }, [form.isPublic, isForwardersLoaded, isForwardersLoading, t]);

  function handleRequestLeadChange(_, newValue, reason) {
    if (newValue?.historyQuery) {
      setLeadInputValue(newValue.historyQuery);
      return;
    }

    if (reason === "clear" || !newValue) {
      setPendingLead(null);
      setIsLeadConfirmOpen(false);
      setSelectedLead(null);
      setLeadInputValue("");
      return;
    }

    if (newValue?.id === selectedLead?.id) {
      setLeadInputValue(getLeadOptionLabel(newValue));
      return;
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    commitLeadHistoryEntry(leadInputValue);
    setPendingLead(newValue);
    setLeadInputValue(getLeadOptionLabel(newValue));
    setIsLeadConfirmOpen(true);
  }

  function handleCloseLeadConfirm() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setPendingLead(null);
    setIsLeadConfirmOpen(false);

    setLeadInputValue(selectedLead ? getLeadOptionLabel(selectedLead) : "");
  }

  function handleConfirmLeadSelection() {
    if (!pendingLead) {
      return;
    }

    setSelectedLead(pendingLead);
    setLeadInputValue(getLeadOptionLabel(pendingLead));
    setPendingLead(null);
    setIsLeadConfirmOpen(false);
  }

  const forwarderOptions = useMemo(() => {
    const normalizedSelectedForwarders = selectedForwarders
      .map(normalizeForwarderOption)
      .filter(Boolean);

    const selectedIds = new Set(
      normalizedSelectedForwarders.map((forwarder) => forwarder.id),
    );

    const filteredForwarders = filterForwardersLocally(
      allForwarders,
      forwarderInputValue,
    );

    const uniqueForwarders = filteredForwarders.filter(
      (forwarder) => !selectedIds.has(forwarder.id),
    );

    return [...normalizedSelectedForwarders, ...uniqueForwarders];
  }, [allForwarders, forwarderInputValue, selectedForwarders]);

  function handleFieldChange(field, value) {
    setForm((prevForm) => ({
      ...prevForm,
      [field]: value,
    }));
  }

  function validateForm() {
    if (!selectedLead?.id) {
      return t("tenders.leadPicker.select");
    }

    if (!form.publicationDateTime) {
      return t("tenders.dates.publicationRequired");
    }

    const publicationDate = new Date(form.publicationDateTime);
    const now = new Date();

    if (Number.isNaN(publicationDate.getTime())) {
      return t("tenders.dates.publicationInvalid");
    }

    if (publicationDate < now) {
      return t("tenders.dates.publicationInPast");
    }

    if (!form.endDateTime) {
      return t("tenders.dates.endRequired");
    }

    const endDate = new Date(form.endDateTime);

    if (Number.isNaN(endDate.getTime())) {
      return t("tenders.dates.endInvalid");
    }

    if (endDate <= now) {
      return t("tenders.dates.endAfterNow");
    }

    if (
      endDate.getTime() - publicationDate.getTime() <
      MIN_GAP_AFTER_PUBLICATION_MS
    ) {
      return t("tenders.dates.endMin30Minutes");
    }

    if (form.isPublic) {
      const maxParticipants = Number(form.maxParticipants);

      if (Number.isNaN(maxParticipants) || maxParticipants < 0) {
        return t("tenders.validation.maxParticipantsNegative");
      }
    }

    if (!form.isPublic && selectedForwarders.length === 0) {
      return t("tenders.validation.privateNeedsForwarder");
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const isPublicTender = form.isPublic;

      const payload = {
        lead_id: selectedLead.id,
        name: form.name.trim(),
        public_date_time: formatDateTimeForTenderApi(
          form.publicationDateTime,
        ),
        end_date_time: formatDateTimeForTenderApi(form.endDateTime),
        type: "forwarder",
        publication_type: isPublicTender ? "public" : "private",
        max_participants: isPublicTender
          ? Number(form.maxParticipants) || 0
          : 0,
      };

      if (!isPublicTender) {
        payload.participants = selectedForwarders.map(
          (forwarder) => forwarder.id,
        );
      }

      const createdTender = await createTender(payload);

      if (form.startAfterCreate) {
        await startTender(createdTender.id);
      } else {
        await reloadTenders();
      }
      setForm(() => createInitialForm());
      setSelectedLead(null);
      onClose();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          error.message ||
          t("tenders.create.failed"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    const query = leadInputValue.trim();

    if (selectedLead && query === getLeadOptionLabel(selectedLead)) {
      setLeads([]);
      setLeadsSearchError("");
      return;
    }

    if (query.length < MIN_LEAD_QUERY_LENGTH) {
      setLeads([]);
      setLeadsSearchError("");
      return;
    }

    let isCancelled = false;

    const timeoutId = setTimeout(async () => {
      try {
        setIsLeadsLoading(true);
        setLeadsSearchError("");

        const response = await searchTenderLeadsApi({
          q: query,
          page: 1,
          perPage: 10,
        });

        if (!isCancelled) {
          setLeads(response.results);
        }
      } catch (error) {
        if (!isCancelled) {
          setLeads([]);
          setLeadsSearchError(
            error.response?.data?.message ||
              error.message ||
              t("tenders.leadPicker.searchFailed"),
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLeadsLoading(false);
        }
      }
    }, 300);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [leadInputValue, selectedLead, t]);

  useEffect(() => {
    if (!form.isPublic) {
      return;
    }

    setSelectedForwarders([]);
    setForwarderInputValue("");
    setForwardersSearchError("");
  }, [form.isPublic]);

  // Private tenders auto-activate on the server once a participant is added
  // (they require at least one), so "start" (only valid from `new`) would
  // fail with a 400 right after creation. Hide + reset this field for
  // private tenders so the submit flow never attempts that start call.
  useEffect(() => {
    if (form.isPublic) {
      return;
    }

    setForm((prevForm) =>
      prevForm.startAfterCreate
        ? { ...prevForm, startAfterCreate: false }
        : prevForm,
    );
  }, [form.isPublic]);

  const nowLocalValue = formatDateTimeLocalValue(new Date());

  // "Дата окончания" can never be in the past, and never less than 30
  // minutes after whatever "Дата публикации" currently holds — recomputed
  // on every render, so it always reflects the live publication value.
  const publicationDateValue = form.publicationDateTime
    ? new Date(form.publicationDateTime)
    : null;

  const endDateTimeMinDate =
    publicationDateValue && !Number.isNaN(publicationDateValue.getTime())
      ? new Date(
          Math.max(
            Date.now(),
            publicationDateValue.getTime() + MIN_GAP_AFTER_PUBLICATION_MS,
          ),
        )
      : new Date();

  const endDateTimeMin = formatDateTimeLocalValue(endDateTimeMinDate);

  // If the user pushes "Дата публикации" forward after already picking an
  // end date, the previously-valid end date can fall below the new
  // minimum — auto-advance it instead of leaving the picker's own min
  // constraint silently disagreeing with its selected value.
  useEffect(() => {
    setForm((prevForm) => {
      if (!prevForm.endDateTime) {
        return prevForm;
      }

      const currentEndDate = new Date(prevForm.endDateTime);

      if (
        Number.isNaN(currentEndDate.getTime()) ||
        currentEndDate.getTime() >= endDateTimeMinDate.getTime()
      ) {
        return prevForm;
      }

      return {
        ...prevForm,
        endDateTime: formatDateTimeLocalValue(endDateTimeMinDate),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.publicationDateTime]);

  return (
    <>
      <AppDialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              m: { xs: 1, sm: 4 },
              width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
              maxHeight: {
                xs: 'calc(100% - 16px)',
                sm: 'calc(100% - 64px)',
              },
            },
          },
        }}
      >
        <DialogTitle>{t("tenders.create.title")}</DialogTitle>

        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
            <Stack spacing={2.5}>
              {submitError && <Alert severity="error">{submitError}</Alert>}

              <Autocomplete
                openOnFocus
                value={selectedLead}
                inputValue={leadInputValue}
                options={leadOptions}
                loading={isLeadsLoading}
                filterOptions={(items) => items}
                getOptionLabel={(option) =>
                  option?.historyQuery ?? getLeadOptionLabel(option)
                }
                isOptionEqualToValue={(option, value) =>
                  option?.id === value?.id
                }
                groupBy={() =>
                  isLeadHistoryVisible ? t("common.search.recent") : ""
                }
                renderGroup={renderHistoryGroup}
                onOpen={refreshLeadHistory}
                noOptionsText={
                  isLeadHistoryVisible
                    ? t("common.search.minChars")
                    : t("tenders.leadPicker.notFound")
                }
                loadingText={t("tenders.leadPicker.searching")}
                onInputChange={(_, newInputValue, reason) => {
                  if (reason === "reset") {
                    setLeadInputValue(newInputValue);
                    return;
                  }

                  if (reason === "clear") {
                    setSelectedLead(null);
                    setLeadInputValue("");
                    setPendingLead(null);
                    setIsLeadConfirmOpen(false);
                    return;
                  }

                  setLeadInputValue(newInputValue);

                  if (
                    selectedLead &&
                    newInputValue !== getLeadOptionLabel(selectedLead)
                  ) {
                    setSelectedLead(null);
                  }
                }}
                onChange={handleRequestLeadChange}
                renderOption={(optionProps, option) => {
                  const { key, ...listItemProps } = optionProps;

                  if (option?.historyQuery) {
                    return (
                      <HistoryOption
                        key={key}
                        optionProps={optionProps}
                        label={option.historyQuery}
                        onRemove={() =>
                          removeLeadHistoryEntry(option.historyQuery)
                        }
                      />
                    );
                  }

                  return (
                    <Box
                      key={key}
                      component="li"
                      {...listItemProps}
                      sx={{
                        py: 1.25,
                        "&:not(:last-of-type)": {
                          borderBottom: "1px solid",
                          borderColor: "divider",
                        },
                      }}
                    >
                      <TenderLeadOption option={option} />
                    </Box>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("tenders.leadPicker.order")}
                    placeholder={t("tenders.searchPlaceholder")}
                    error={Boolean(leadsSearchError)}
                    helperText={
                      leadsSearchError ||
                      t("tenders.leadPicker.hint")
                    }
                  />
                )}
              />

              <TextField
                label={t("tenders.create.name")}
                placeholder={t("tenders.create.namePlaceholder")}
                value={form.name}
                onChange={(event) =>
                  handleFieldChange("name", event.target.value)
                }
                fullWidth
              />

              <TextField
                label={t("tenders.dates.publicationDate")}
                type="datetime-local"
                value={form.publicationDateTime}
                onChange={(event) =>
                  handleFieldChange(
                    "publicationDateTime",
                    event.target.value,
                  )
                }
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                  htmlInput: {
                    min: nowLocalValue,
                  },
                }}
                fullWidth
              />

              <TextField
                label={t("common.fields.endDate")}
                type="datetime-local"
                value={form.endDateTime}
                onChange={(event) =>
                  handleFieldChange("endDateTime", event.target.value)
                }
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                  htmlInput: {
                    min: endDateTimeMin,
                  },
                }}
                fullWidth
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.isPublic}
                    onChange={(event) => {
                      const isPublic = event.target.checked;

                      handleFieldChange("isPublic", isPublic);

                      if (isPublic) {
                        setSelectedForwarders([]);
                        setForwarderInputValue("");
                        setForwardersSearchError("");
                      }
                    }}
                  />
                }
                label={t("tenders.create.publicAuction")}
              />

              {form.isPublic && (
                <TextField
                  label={t("tenders.create.maxParticipants")}
                  type="number"
                  value={form.maxParticipants}
                  onChange={(event) =>
                    handleFieldChange("maxParticipants", event.target.value)
                  }
                  slotProps={{
                    htmlInput: {
                      min: 0,
                    },
                  }}
                  fullWidth
                />
              )}

              {form.isPublic && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={Boolean(form.startAfterCreate)}
                      onChange={(event) =>
                        handleFieldChange(
                          "startAfterCreate",
                          event.target.checked,
                        )
                      }
                    />
                  }
                  label={t("tenders.create.startAfterCreate")}
                />
              )}

              {!form.isPublic && (
                <Autocomplete
                  multiple
                  value={selectedForwarders}
                  inputValue={forwarderInputValue}
                  options={forwarderOptions}
                  loading={isForwardersLoading}
                  filterOptions={(items) => items}
                  getOptionLabel={(option) =>
                    option?.fullName || option?.companyName || ""
                  }
                  isOptionEqualToValue={(option, value) =>
                    option?.id === value?.id
                  }
                  filterSelectedOptions
                  onOpen={loadForwarders}
                  noOptionsText={
                    isForwardersLoaded
                      ? t("common.forwarderPicker.notFound")
                      : t("common.forwarderPicker.clickToLoad")
                  }
                  loadingText={t("common.forwarderPicker.loading")}
                  onInputChange={(_, newInputValue, reason) => {
                    if (reason === "reset") {
                      return;
                    }

                    setForwarderInputValue(newInputValue);
                  }}
                  onChange={(_, newValue) => {
                    setSelectedForwarders(
                      newValue.map(normalizeForwarderOption).filter(Boolean),
                    );
                    setForwarderInputValue("");
                  }}
                  renderValue={(tagValue, getItemProps) =>
                    tagValue.map((option, index) => {
                      const { key, ...itemProps } = getItemProps({
                        index,
                      });

                      return (
                        <Chip
                          key={key}
                          label={
                            option.fullName || option.companyName || option.id
                          }
                          {...itemProps}
                          sx={{
                            maxWidth: "100%",
                            height: 28,
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            bgcolor: "primary.main",
                            color: "primary.contrastText",
                            borderRadius: "10px",

                            "& .MuiChip-deleteIcon": {
                              color: "primary.contrastText",
                              opacity: 0.85,
                              fontSize: 18,
                            },

                            "& .MuiChip-deleteIcon:hover": {
                              color: "primary.contrastText",
                              opacity: 1,
                            },
                          }}
                        />
                      );
                    })
                  }
                  renderOption={(optionProps, option) => {
                    const { key, ...listItemProps } = optionProps;

                    return (
                      <Box
                        key={key}
                        component="li"
                        {...listItemProps}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 2,
                          py: 1.2,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography fontWeight={700}>
                            {option.fullName || t("common.empty.fullNameNotSpecified")}
                          </Typography>

                          <Typography
                            color="text.secondary"
                            sx={{ fontSize: 12 }}
                          >
                            {option.phone ||
                              option.iin ||
                              option.companyBin ||
                              t("common.empty.contactsNotSpecified")}
                          </Typography>
                        </Box>

                        {option.companyName && (
                          <Chip
                            size="small"
                            label={option.companyName}
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 500,
                            }}
                          />
                        )}
                      </Box>
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("forwarders.title")}
                      placeholder={
                        selectedForwarders.length > 0
                          ? ""
                          : t("common.forwarderPicker.searchHint")
                      }
                      onFocus={loadForwarders}
                      error={Boolean(forwardersSearchError)}
                      helperText={
                        forwardersSearchError ||
                        t("tenders.create.privateHint")
                      }
                    />
                  )}
                />
              )}
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isSubmitting}>
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? t("common.actions.creating") : t("tenders.create.action")}
          </Button>
        </DialogActions>
      </AppDialog>
      <AppDialog open={isLeadConfirmOpen} onClose={handleCloseLeadConfirm}>
        <DialogTitle>{t("tenders.leadPicker.sectionTitle")}</DialogTitle>

        <DialogContent>
          <DialogContentText>
            {t("tenders.create.confirm")}
          </DialogContentText>

          {pendingLead && (
            <Box sx={{ mt: 2 }}>
              <Typography fontWeight={700}>
                {pendingLead.title ||
                  pendingLead.label ||
                  t("leads.details.number", { num: pendingLead.id })}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {t("tenders.leadPicker.cargoLabel", { cargo: pendingLead.cargo || t("common.empty.notSpecifiedM") })}
              </Typography>

              {pendingLead.forwarder && (
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  {t("tenders.leadPicker.forwarder", { name: pendingLead.forwarder })}
                </Typography>
              )}

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {t("tenders.leadPicker.priceLabel", { price: formatMoney(pendingLead.price) })}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseLeadConfirm}>{t("common.actions.cancel")}</Button>

          <Button variant="contained" onClick={handleConfirmLeadSelection}>
            {t("tenders.leadPicker.selectAction")}
          </Button>
        </DialogActions>
      </AppDialog>
    </>
  );
}

CreateTenderModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
