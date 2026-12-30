import { truncateId } from "../../../shared/helpers/data-grid.helpers";
// truncateId — из data-grid.helpers
import { getDriverVehicleNumber } from "../../../shared/helpers/vehicle-number.helpers";
// getDriverVehicleNumber — из vehicle-number.helpers
import { toApiTimestamp } from '../../../shared/helpers/date.helpers';
// toApiTimestamp — из date.helpers
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { getParticipantTypeLabel } from "../../customer-tenders/ui/tender-details/components/tender-participants.helpers";
// getParticipantTypeLabel — из tender-participants.helpers
import { SUPPORT_CHAT_ID } from "./chat.mock";
// SUPPORT_CHAT_ID — мок-данные для режима без бэкенда

// Confirmed system-wide role_id table.
export const CHAT_ROLE_ID = {
  FORWARDER: 1,
  CUSTOMER: 2,
  FACTOR: 3,
  DRIVER: 4,
  SUPPORT_AGENT: 5,
};

const CUSTOMER_PARTICIPANT_ROLE_ID = CHAT_ROLE_ID.CUSTOMER;

const CHAT_ROLE_LABEL_KEY_BY_ID = {
  [CHAT_ROLE_ID.FORWARDER]: 'common.fields.forwarder',
  [CHAT_ROLE_ID.CUSTOMER]: 'common.fields.customer',
  [CHAT_ROLE_ID.FACTOR]: 'common.fields.factor',
  [CHAT_ROLE_ID.DRIVER]: 'common.fields.driver',
  [CHAT_ROLE_ID.SUPPORT_AGENT]: 'chat.types.support',
};

/**
 * Возвращает идентификатора by подписи role чата.
 *
 * @param {string|number} roleId
 * @returns {*}
 */
export function getChatRoleLabelById(roleId) {
  const key = CHAT_ROLE_LABEL_KEY_BY_ID[roleId];

  return key ? i18n.t(key) : '';
}

const CHAT_ROLE_ID_BY_ROLE_STRING = {
  forwarder: CHAT_ROLE_ID.FORWARDER,
  customer: CHAT_ROLE_ID.CUSTOMER,
  factor: CHAT_ROLE_ID.FACTOR,
  driver: CHAT_ROLE_ID.DRIVER,
};

/**
 * Определяет string role from идентификатора role чата.
 *
 * @param {*} role
 * @returns {*}
 */
export function resolveChatRoleIdFromRoleString(role) {
  return CHAT_ROLE_ID_BY_ROLE_STRING[role] ?? null;
}

/**
 * @param {object} apiMessage
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @returns {object}
 */
export function mapLeadChatMessageFromApi(apiMessage, leadId, chatType = "lead") {
  const roleId = apiMessage?.participant?.role_id ?? null;
  const isMine = roleId === CUSTOMER_PARTICIPANT_ROLE_ID;

  return {
    id: apiMessage?.id,
    authorType: isMine ? "me" : "them",
    text: apiMessage?.message ?? "",
    createdAt: apiMessage?.created_at,
    attachments: normalizeLeadChatAttachments(apiMessage?.attachments, leadId, chatType),
    isViewed: apiMessage?.is_viewed ?? null,
    isDeleted: Boolean(apiMessage?.is_deleted),
    participantId: apiMessage?.participant?.id ?? null,
    participantRoleId: roleId,
  };
}

// Resolves .messages.read's bare participant_id to a role_id.
/**
 * @param {object[]} apiMessages
 * @returns {Record<string|number, number>}
 */
export function buildParticipantRoleMap(apiMessages) {
  const map = {};

  for (const apiMessage of Array.isArray(apiMessages) ? apiMessages : []) {
    const participantId = apiMessage?.participant?.id;
    const roleId = apiMessage?.participant?.role_id;

    if (participantId != null && roleId != null) {
      map[participantId] = roleId;
    }
  }

  return map;
}

// UNCONFIRMED: 1=pdf confirmed; 7=image/jpeg is still not backed by backend docs, but
// is confirmed working in practice on driver-mobile — other ids fall back to a generic
//    binary type.
const LEAD_CHAT_MIME_TYPE_BY_ID = {
  1: "application/pdf",
  7: "image/jpeg",
};
const DEFAULT_LEAD_CHAT_MIME_TYPE = "application/octet-stream";

/**
 * Определяет типа mime вложения чата заказа.
 *
 * @param {string|number} mimeTypeId
 * @returns {*}
 */
function resolveLeadChatAttachmentMimeType(mimeTypeId) {
  return LEAD_CHAT_MIME_TYPE_BY_ID[mimeTypeId] || DEFAULT_LEAD_CHAT_MIME_TYPE;
}

/**
 * @param {object} apiAttachment
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @returns {object}
 */
function mapLeadChatAttachmentFromApi(apiAttachment, leadId, chatType = "lead") {
  return {
    id: apiAttachment?.id,
    fileName: apiAttachment?.file_name ?? "",
    fileType: resolveLeadChatAttachmentMimeType(apiAttachment?.mime_type_id),
    leadId,
    chatType,
    filePath: apiAttachment?.file_path,
  };
}

/**
 * @param {object[]} apiAttachments
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @returns {object[]}
 */
function normalizeLeadChatAttachments(apiAttachments, leadId, chatType = "lead") {
  if (!Array.isArray(apiAttachments)) {
    return [];
  }

  return apiAttachments.map((apiAttachment) =>
    mapLeadChatAttachmentFromApi(apiAttachment, leadId, chatType),
  );
}

// GAP: factoring message history is not paginated — only page 1 is fetched.
/**
 * Приводит к единому виду ответа API messages чата заказа.
 *
 * @param {*} response
 * @returns {*}
 */
export function normalizeLeadChatMessagesResponse(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.results)) {
    return response.results;
  }

  if (Array.isArray(response?.messages)) {
    return response.messages;
  }

  return [];
}

/**
 * Приводит к единому виду ответа API сообщения чата заказа.
 *
 * @param {*} response
 * @returns {*}
 */
export function normalizeLeadChatMessageResponse(response) {
  if (response && typeof response === "object" && "id" in response) {
    return response;
  }

  if (response?.data && typeof response.data === "object") {
    return response.data;
  }

  return response;
}

/**
 * Возвращает подписи role участника.
 *
 * @param {*} role
 * @returns {*}
 */
function getParticipantRoleLabel(role) {
  if (!role) {
    return i18n.t("chat.participant");
  }

  const roleId = resolveChatRoleIdFromRoleString(role);

  return (
    (roleId && getChatRoleLabelById(roleId)) || getParticipantTypeLabel(role) || role
  );
}

/**
 * Вспомогательная функция: count участника unexpected if warn.
 *
 * @param {*} apiParticipants
 * @param {*} chatType
 * @returns {void}
 */
function warnIfUnexpectedParticipantCount(apiParticipants, chatType) {
  if (apiParticipants.length > 1 && chatType !== "factoring") {
    console.warn(
      `[chat] /chat/participants?chat_type=${chatType} returned more than one participant — expected exactly one per the confirmed example. Using the first.`,
      apiParticipants,
    );
  }
}

/**
 * Преобразует api from участника чата заказа.
 *
 * @param {*} apiParticipant
 * @returns {object}
 */
function mapLeadChatParticipantFromApi(apiParticipant) {
  const fullName = apiParticipant?.person_fio || undefined;
  const companyName = apiParticipant?.company_name || undefined;

  return {
    name: fullName || companyName || i18n.t("chat.participantLabel"),
    role: getParticipantRoleLabel(apiParticipant?.role),
    roleId: resolveChatRoleIdFromRoleString(apiParticipant?.role),
    fullName,
    companyName,
    bin: apiParticipant?.company_bin || undefined,
    iin: apiParticipant?.person_iin || undefined,
    avatarUrl: apiParticipant?.avatar || undefined,
  };
}

/**
 * Приводит к единому виду ответа API участников чата заказа.
 *
 * @param {*} response
 * @returns {*}
 */
export function normalizeLeadChatParticipantsResponse(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.results)) {
    return response.results;
  }

  return [];
}

/**
 * @param {object[]} apiParticipants
 * @param {string} [chatType]
 * @returns {object[]}
 */
export function buildLeadCounterpartsFromParticipants(apiParticipants, chatType = "lead") {
  if (!Array.isArray(apiParticipants) || apiParticipants.length === 0) {
    return [];
  }

  warnIfUnexpectedParticipantCount(apiParticipants, chatType);

  return apiParticipants.map(mapLeadChatParticipantFromApi);
}

/**
 * @param {object[]} apiParticipants
 * @param {string} [chatType]
 * @returns {object|null}
 */
export function buildLeadCounterpartFromParticipants(apiParticipants, chatType = "lead") {
  const counterparts = buildLeadCounterpartsFromParticipants(apiParticipants, chatType);
  return counterparts[0] || null;
}

/**
 * @param {object} lead
 * @returns {object}
 */
export function buildLeadCounterpartFromLead(lead) {
  const forwarder = lead?.forwarder;
  const hasForwarderInfo = Boolean(
    forwarder && (forwarder.companyName || (forwarder.fullName && forwarder.fullName !== "Не указан")),
  );

  if (hasForwarderInfo) {
    return {
      name: forwarder.companyName || forwarder.fullName,
      role: i18n.t("common.fields.forwarder"),
      phone: forwarder.phone || undefined,
      fullName: forwarder.fullName && forwarder.fullName !== "Не указан" ? forwarder.fullName : undefined,
      companyName: forwarder.companyName || undefined,
    };
  }

  return {
    name: i18n.t("leads.details.number", { num: truncateId(lead?.num ?? lead?.id) }),
    role: i18n.t("common.fields.forwarder"),
  };
}

// lead.driver is either { id, person_fio } or the string "Не назначен" when unassigned.
/**
 * @param {object} lead
 * @returns {object|null}
 */
export function buildDriverCounterpartFromLead(lead) {
  const driver = lead?.driver;

  if (!driver || typeof driver !== "object") {
    return null;
  }

  const driverName = driver.person_fio;

  if (!driverName) {
    return null;
  }

  return {
    name: driverName,
    role: getChatRoleLabelById(CHAT_ROLE_ID.DRIVER),
    fullName: driverName,
    vehicleNumber: getDriverVehicleNumber(driver, lead) || undefined,
  };
}

/**
 * Вспомогательная функция: текста to location coerce.
 *
 * @param {*} value
 * @returns {*}
 */
function coerceLocationToText(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    return value.city || value.address || value.label || value.name || value.title || "";
  }

  return String(value);
}

/**
 * Убирает prefix city.
 *
 * @param {string} text
 * @returns {string}
 */
function stripCityPrefix(text) {
  return text.replace(/^г\.?\s*/i, "").trim();
}

const LOCATION_COUNTRY_TOKENS = ["казахстан", "kazakhstan", "рк", "kz"];

// UNCONFIRMED: city-parsing format inferred from a mock fixture, not verified against real
//    API payloads.
/**
 * Извлекает текста location from city.
 *
 * @param {string} text
 * @returns {*}
 */
function extractCityFromLocationText(text) {
  const segments = text
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return "";
  }

  const nonCountrySegments = segments.filter(
    (segment) => !LOCATION_COUNTRY_TOKENS.includes(segment.toLowerCase()),
  );

  const candidate = nonCountrySegments[nonCountrySegments.length - 1] || segments[0];

  return stripCityPrefix(candidate);
}

/**
 * Извлекает подписи city.
 *
 * @param {*} waypoint
 * @param {*} fallbackLocationValue
 * @returns {*}
 */
function extractCityLabel(waypoint, fallbackLocationValue) {
  const waypointCityText = coerceLocationToText(waypoint?.city);

  if (waypointCityText) {
    return stripCityPrefix(waypointCityText);
  }

  const fallbackText = coerceLocationToText(fallbackLocationValue);

  if (!fallbackText) {
    return "";
  }

  return extractCityFromLocationText(fallbackText);
}

/**
 * Вспомогательная функция: cities маршрута collapse.
 *
 * @param {*} fromCity
 * @param {*} toCity
 * @param {object} options
 * @returns {*}
 */
function collapseRouteCities(fromCity, toCity, { allowCollapseWhenEqual }) {
  if (!fromCity && !toCity) {
    return "";
  }

  if (!toCity) {
    return fromCity;
  }

  if (!fromCity) {
    return toCity;
  }

  if (allowCollapseWhenEqual && fromCity.toLowerCase() === toCity.toLowerCase()) {
    return fromCity;
  }

  return `${fromCity} → ${toCity}`;
}

/**
 * Собирает summary маршрута заказа.
 *
 * @param {*} lead
 * @returns {*}
 */
export function buildLeadRouteSummary(lead) {
  const waypoints = Array.isArray(lead?.waypoints) ? lead.waypoints : [];
  const firstWaypoint = waypoints[0];
  const lastWaypoint = waypoints[waypoints.length - 1];

  const fromCity = extractCityLabel(firstWaypoint, lead?.from_location);
  const toCity = extractCityLabel(lastWaypoint, lead?.to_location);

  const derivedFromFallbackOnly = !firstWaypoint && !lastWaypoint;

  return collapseRouteCities(fromCity, toCity, {
    allowCollapseWhenEqual: derivedFromFallbackOnly,
  });
}

/**
 * Собирает fallback контрагента факторинга.
 *
 * @param {string|number} factoringId
 * @returns {object}
 */
function buildFactoringCounterpartFallback(factoringId) {
  return {
    name: i18n.t("factorings.details.number", { id: truncateId(factoringId) }),
    role: i18n.t("enums.complaintTarget.factoring"),
  };
}

/**
 * Собирает fallback контрагента delivery.
 *
 * @param {string|number} id
 * @returns {object}
 */
function buildDeliveryCounterpartFallback(id) {
  return {
    name: i18n.t("chat.types.deliveryNumber", { id: truncateId(id) }),
    role: i18n.t("chat.types.delivery"),
  };
}

/**
 * Собирает fallback контрагента support.
 *
 * @returns {object}
 */
function buildSupportCounterpartFallback() {
  return {
    name: i18n.t("chat.types.supportFull"),
    role: i18n.t("chat.types.support"),
  };
}

/**
 * Определяет ключа category чата.
 *
 * @param {*} chatType
 * @returns {string}
 */
function resolveChatCategoryKey(chatType) {
  if (chatType === "factoring") {
    return "factorings";
  }

  if (chatType === "delivery") {
    return "delivery";
  }

  if (chatType === "support") {
    return "support";
  }

  return "shipments";
}

/**
 * @param {object} options
 * @param {string|number} [options.leadId]
 * @param {string|number} [options.entityId]
 * @param {object} [options.lead]
 * @param {object} [options.counterpart]
 * @param {object[]} [options.counterparts]
 * @param {string} [options.routeSummary]
 * @param {string} [options.fallbackActivityAt]
 * @param {string} [options.chatType]
 * @param {object[]} apiMessages
 * @returns {object}
 */
export function buildLeadChatFromApiMessages({
  leadId,
  entityId,
  lead,
  counterpart,
  counterparts,
  routeSummary,
  fallbackActivityAt,
  chatType = "lead",
}, apiMessages) {
  const isSupport = chatType === "support";
  const resolvedEntityId = isSupport ? SUPPORT_CHAT_ID : entityId ?? leadId;

  const messages = apiMessages
    .map((apiMessage) => mapLeadChatMessageFromApi(apiMessage, leadId, chatType))
    .sort((a, b) => toApiTimestamp(a.createdAt) - toApiTimestamp(b.createdAt));

  const lastMessage = messages[messages.length - 1];

  const unreadCount = messages.filter(
    (message) => message.authorType === "them" && message.isViewed === false,
  ).length;

  const isFactoring = chatType === "factoring";
  const isDelivery = chatType === "delivery";

  const resolvedCounterpart =
    counterpart ||
    (isSupport
      ? buildSupportCounterpartFallback()
      : isFactoring
        ? buildFactoringCounterpartFallback(resolvedEntityId)
        : isDelivery
          ? buildDeliveryCounterpartFallback(resolvedEntityId)
          : buildLeadCounterpartFromLead(lead));

  return {
    id: isSupport ? SUPPORT_CHAT_ID : `${chatType}-chat-${resolvedEntityId}`,
    entityType: chatType,
    entityId: resolvedEntityId,
    apiEntityId: isSupport ? null : leadId,
    categoryKey: resolveChatCategoryKey(chatType),
    counterpart: resolvedCounterpart,
    counterparts:
      counterparts && counterparts.length > 0 ? counterparts : [resolvedCounterpart],
    routeSummary:
      isFactoring || isSupport ? "" : routeSummary ?? (lead ? buildLeadRouteSummary(lead) : ""),
    unreadCount,
    lastActivityAt: lastMessage?.createdAt || fallbackActivityAt || new Date().toISOString(),
    messages,
    participantRoleById: buildParticipantRoleMap(apiMessages),
    remoteChatId: apiMessages[0]?.chat_id ?? null,
    messagesLoaded: true,
  };
}

/**
 * Приводит к единому виду ответа API списка чатов заказа.
 *
 * @param {*} response
 * @returns {object}
 */
export function normalizeLeadChatsListResponse(response) {
  const entries = Array.isArray(response?.results) ? response.results : [];

  return {
    entries,
    meta: response?.meta || {},
  };
}

// GAP: /customer/v1/chats has no participant/forwarder data — list rows show generic
//    fallback names until the chat is opened.
/**
 * @param {object} apiChatEntry
 * @returns {object}
 */
export function mapLeadChatListEntryFromApi(apiChatEntry) {
  const chatType = apiChatEntry?.chat_type || "lead";
  const isSupport = chatType === "support";
  const leadId = apiChatEntry?.lead_id ?? apiChatEntry?.lead?.id;
  const lead = apiChatEntry?.lead;

  const fromCity = stripCityPrefix(coerceLocationToText(lead?.from_city));
  const toCity = stripCityPrefix(coerceLocationToText(lead?.to_city));

  const lastMessageText = apiChatEntry?.last_message ?? "";
  const lastMessageAt = apiChatEntry?.last_message_at ?? null;
  // An attachment-only last message legitimately has empty text — use
  // last_message_at (not the text) to decide whether a last message exists at
  // all, so its createdAt (needed for the newest-wins comparison in
  // getLastMessage) isn't discarded along with the empty text.
  const hasLastMessage = Boolean(lastMessageAt);

  const counterpart = isSupport
    ? buildSupportCounterpartFallback()
    : chatType === "factoring"
      ? buildFactoringCounterpartFallback(leadId)
      : chatType === "delivery"
        ? buildDeliveryCounterpartFallback(leadId)
        : { name: i18n.t("leads.details.number", { num: truncateId(lead?.num ?? leadId) }), role: i18n.t("common.fields.forwarder") };

  return {
    id: isSupport ? SUPPORT_CHAT_ID : `${chatType}-chat-${leadId}`,
    entityType: chatType,
    entityId: isSupport ? SUPPORT_CHAT_ID : leadId,
    categoryKey: resolveChatCategoryKey(chatType),
    counterpart,
    routeSummary:
      chatType === "lead"
        ? collapseRouteCities(fromCity, toCity, { allowCollapseWhenEqual: true })
        : "",
    unreadCount: apiChatEntry?.unread_count ?? 0,
    lastActivityAt: lastMessageAt || new Date().toISOString(),
    messages: hasLastMessage
      ? [
          {
            id: `${apiChatEntry?.chat_id ?? leadId}-preview`,
            text: lastMessageText,
            createdAt: lastMessageAt,
          },
        ]
      : [],
    // Dedicated preview-text carrier, kept separate from `messages` so a
    // list refresh can update a fully-loaded chat's displayed last message
    // without touching its protected, real `messages` array.
    lastMessagePreview: hasLastMessage
      ? { text: lastMessageText, createdAt: lastMessageAt }
      : null,
    remoteChatId: apiChatEntry?.chat_id ?? null,
    messagesLoaded: false,
  };
}
