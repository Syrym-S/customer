import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import {
  APP_TIMEZONE,
  getDateLocale,
  parseApiDate,
} from '../../../shared/helpers/date.helpers';
// APP_TIMEZONE, getDateLocale, parseApiDate — из date.helpers

/**
 * @param {string|null|undefined} text
 * @param {number} [maxLength]
 * @returns {string}
 */
export function truncateText(text, maxLength = 60) {
  if (!text) {
    return "";
  }

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trimEnd()}…`;
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatRelativeTime(value) {
  if (!value) {
    return "";
  }

  const date = parseApiDate(value);

  if (!date) {
    return "";
  }

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) {
    return i18n.t("chat.time.justNow");
  }

  if (diffMin < 60) {
    return i18n.t("chat.time.minutes", { count: diffMin });
  }

  const diffHours = Math.floor(diffMin / 60);

  if (diffHours < 24) {
    return i18n.t("chat.time.hours", { count: diffHours });
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 1) {
    return i18n.t("chat.time.yesterday");
  }

  if (diffDays < 7) {
    return i18n.t("chat.time.days", { count: diffDays });
  }

  return date.toLocaleDateString(getDateLocale(), {
    timeZone: APP_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
  });
}

// For a fully-loaded chat, `messages` (real, live-updated) and
// `lastMessagePreview` (from the most recent list refresh) can each be the
// fresher source depending on timing — WS may have appended a newer message
// since the last list refresh, or a list refresh may have picked up a
// message sent while this chat's WS connection was closed. Pick whichever
// is actually newer rather than preferring one source outright.
/**
 * @param {object|null|undefined} chat
 * @returns {object|null}
 */
export function getLastMessage(chat) {
  const lastFromMessages = chat?.messages?.length
    ? chat.messages[chat.messages.length - 1]
    : null;

  const preview = chat?.lastMessagePreview || null;

  if (!lastFromMessages) {
    return preview;
  }

  if (!preview) {
    return lastFromMessages;
  }

  return new Date(preview.createdAt) > new Date(lastFromMessages.createdAt)
    ? preview
    : lastFromMessages;
}

/**
 * @param {object[]} chats
 * @param {string} entityType
 * @param {string|number} entityId
 * @returns {object[]}
 */
export function getEntityChats(chats, entityType, entityId) {
  if (!entityType || !entityId) {
    return [];
  }

  return chats.filter(
    (chat) =>
      chat.entityType === entityType && String(chat.entityId) === String(entityId),
  );
}

/**
 * @param {object[]} chats
 * @param {string} entityType
 * @param {string|number} entityId
 * @returns {object|null}
 */
export function findMostRecentEntityChat(chats, entityType, entityId) {
  const entityChats = getEntityChats(chats, entityType, entityId);

  if (entityChats.length === 0) {
    return null;
  }

  return entityChats.reduce((mostRecent, chat) =>
    new Date(chat.lastActivityAt) > new Date(mostRecent.lastActivityAt)
      ? chat
      : mostRecent,
  );
}

/**
 * @param {object[]} chats
 * @param {string} categoryKey
 * @returns {object[]}
 */
export function getChatsByCategory(chats, categoryKey) {
  return chats
    .filter((chat) => chat.categoryKey === categoryKey)
    .sort(
      (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt),
    );
}

/**
 * @param {object[]} chats
 * @param {string} categoryKey
 * @returns {number}
 */
export function getCategoryUnreadCount(chats, categoryKey) {
  return chats
    .filter((chat) => chat.categoryKey === categoryKey)
    .reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
}

/**
 * @param {object[]} chats
 * @returns {number}
 */
export function getTotalUnreadCount(chats) {
  return chats.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
}

export const CHAT_MESSAGES_PAGE_SIZE = 25;

/**
 * Определяет count loaded.
 *
 * @param {*} chat
 * @param {*} pagination
 * @returns {*}
 */
function resolveLoadedCount(chat, pagination) {
  return Math.min(
    pagination?.loadedCount ?? CHAT_MESSAGES_PAGE_SIZE,
    chat.messages.length,
  );
}

/**
 * @param {object|null|undefined} chat
 * @param {object|null|undefined} pagination
 * @returns {object[]}
 */
export function getLoadedMessages(chat, pagination) {
  const loadedCount = resolveLoadedCount(chat, pagination);
  return chat.messages.slice(chat.messages.length - loadedCount);
}

/**
 * @param {object|null|undefined} chat
 * @param {object|null|undefined} pagination
 * @returns {boolean}
 */
export function hasMoreMessages(chat, pagination) {
  const loadedCount = resolveLoadedCount(chat, pagination);
  return loadedCount < chat.messages.length;
}

export const CHAT_ATTACHMENT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export const CHAT_ATTACHMENT_ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
];

export const CHAT_ATTACHMENT_MAX_SIZE_MB = 10;
export const CHAT_ATTACHMENT_MAX_SIZE_BYTES =
  CHAT_ATTACHMENT_MAX_SIZE_MB * 1024 * 1024;

export const CHAT_ATTACHMENT_MAX_COUNT = 5;

/**
 * @param {object|null|undefined} attachment
 * @returns {boolean}
 */
export function isImageAttachment(attachment) {
  return Boolean(attachment?.fileType?.startsWith("image/"));
}

/**
 * @param {number|null|undefined} size
 * @returns {string}
 */
export function formatFileSize(size) {
  if (!size && size !== 0) {
    return "";
  }

  if (size < 1024) {
    return i18n.t("common.units.bytes", { value: size });
  }

  if (size < 1024 * 1024) {
    return i18n.t("common.units.kilobytes", { value: (size / 1024).toFixed(0) });
  }

  return i18n.t("common.units.megabytes", { value: (size / 1024 / 1024).toFixed(2) });
}

/**
 * @param {File} file
 * @returns {string}
 */
export function validateChatAttachmentFile(file) {
  const fileExtension = String(file.name || "")
    .split(".")
    .pop()
    ?.toLowerCase();

  const hasAllowedType = CHAT_ATTACHMENT_ALLOWED_MIME_TYPES.includes(
    file.type,
  );
  const hasAllowedExtension =
    CHAT_ATTACHMENT_ALLOWED_EXTENSIONS.includes(fileExtension);

  if (!hasAllowedType && !hasAllowedExtension) {
    return i18n.t("chat.attachments.allowedTypes");
  }

  if (file.size > CHAT_ATTACHMENT_MAX_SIZE_BYTES) {
    return i18n.t("chat.attachments.maxSize", { size: CHAT_ATTACHMENT_MAX_SIZE_MB });
  }

  return "";
}

const AVATAR_LEGAL_FORM_PREFIXES = ["тоо", "ао", "оао", "зао", "ип", "пк", "гп", "кх"];

const AVATAR_PALETTE = [
  "#1976D2",
  "#0097A7",
  "#7B1FA2",
  "#C2185B",
  "#F57C00",
  "#5D4037",
  "#388E3C",
  "#455A64",
];

/**
 * Убирает prefix формы legal аватара.
 *
 * @param {string} text
 * @returns {*}
 */
function stripAvatarLegalFormPrefix(text) {
  const words = text.trim().split(/\s+/);

  if (
    words.length > 1 &&
    AVATAR_LEGAL_FORM_PREFIXES.includes(words[0].toLowerCase())
  ) {
    return words.slice(1).join(" ");
  }

  return text;
}

/**
 * Убирает quotes аватара.
 *
 * @param {string} text
 * @returns {string}
 */
function stripAvatarQuotes(text) {
  return text.replace(/[«»"']/g, "").trim();
}

/**
 * @param {object|null|undefined} counterpart
 * @returns {string}
 */
export function getCounterpartAvatarSource(counterpart) {
  return counterpart?.companyName || counterpart?.name || "";
}

/**
 * @param {object|null|undefined} counterpart
 * @returns {string}
 */
export function getCounterpartInitials(counterpart) {
  const raw = getCounterpartAvatarSource(counterpart);

  if (!raw) {
    return "?";
  }

  const cleaned = stripAvatarQuotes(stripAvatarLegalFormPrefix(raw));
  const words = cleaned.split(/\s+/).filter((word) => /\p{L}/u.test(word));

  if (words.length === 0) {
    return "?";
  }

  if (words.length === 1) {
    const word = words[0];

    const humps = [...word]
      .filter((char, index) => index === 0 || char === char.toUpperCase())
      .slice(0, 2)
      .join("");

    return (humps.length >= 2 ? humps : word.slice(0, 2)).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * @param {object|null|undefined} counterpart
 * @returns {string}
 */
export function getCounterpartAvatarColor(counterpart) {
  const source = getCounterpartAvatarSource(counterpart) || "?";

  let hash = 0;

  for (let i = 0; i < source.length; i += 1) {
    hash = source.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % AVATAR_PALETTE.length;

  return AVATAR_PALETTE[index];
}
