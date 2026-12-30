import { create } from "zustand";
// zustand: create — глобальное хранилище состояния
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { toApiTimestamp } from "../../../shared/helpers/date.helpers";
// toApiTimestamp — из date.helpers
import { CHAT_CATEGORIES, SUPPORT_CHAT_ID, createMockMessageId, createSupportChat } from "./chat.mock";
// CHAT_CATEGORIES, SUPPORT_CHAT_ID, createMockMessageId, createSupportChat — мок-данные
//    для режима без бэкенда
import { CHAT_MESSAGES_PAGE_SIZE } from "./chat.helpers";
// CHAT_MESSAGES_PAGE_SIZE — из chat.helpers
import {
  buildLeadChatFromApiMessages,
  buildLeadCounterpartsFromParticipants,
  CHAT_ROLE_ID,
  mapLeadChatListEntryFromApi,
  mapLeadChatMessageFromApi,
  normalizeLeadChatMessageResponse,
  normalizeLeadChatMessagesResponse,
  normalizeLeadChatParticipantsResponse,
  normalizeLeadChatsListResponse,
} from "./chat.mappers";
// buildLeadChatFromApiMessages, buildLeadCounterpartsFromParticipants, CHAT_ROLE_ID,
//    mapLeadChatListEntryFromApi, mapLeadChatMessageFromApi,
//    normalizeLeadChatMessageResponse, normalizeLeadChatMessagesResponse,
//    normalizeLeadChatParticipantsResponse, normalizeLeadChatsListResponse — приведение
//    ответа API к модели
import {
  deleteLeadChatMessageApi,
  deleteSupportChatMessageApi,
  editLeadChatMessageApi,
  editSupportChatMessageApi,
  fetchLeadChatMessagesApi,
  fetchLeadChatParticipantsApi,
  fetchLeadChatsListApi,
  fetchSupportChatMessagesApi,
  markLeadChatAsReadApi,
  markSupportChatAsReadApi,
  sendLeadChatMessageApi,
  sendSupportChatMessageApi,
} from "../api/chat.api";
// deleteLeadChatMessageApi, deleteSupportChatMessageApi, editLeadChatMessageApi,
//    editSupportChatMessageApi, fetchLeadChatMessagesApi, fetchLeadChatParticipantsApi,
//    fetchLeadChatsListApi, fetchSupportChatMessagesApi, markLeadChatAsReadApi,
//    markSupportChatAsReadApi, sendLeadChatMessageApi, sendSupportChatMessageApi — запросы
//    к API
import { notifyError } from "../../../shared/model/notifications.store";
// notifyError — глобальное состояние

const LOAD_OLDER_MESSAGES_MIN_DELAY_MS = 400;
const LOAD_OLDER_MESSAGES_MAX_DELAY_MS = 800;

/**
 * Вспомогательная функция: ms delay load random.
 *
 * @returns {*}
 */
function randomLoadDelayMs() {
  return (
    LOAD_OLDER_MESSAGES_MIN_DELAY_MS +
    Math.random() *
      (LOAD_OLDER_MESSAGES_MAX_DELAY_MS - LOAD_OLDER_MESSAGES_MIN_DELAY_MS)
  );
}

/**
 * Проверяет идентификатора сообщения optimistic pending.
 *
 * @param {string|number} id
 * @returns {boolean}
 */
function isPendingOptimisticMessageId(id) {
  return typeof id === "string" && id.startsWith("mock-message-");
}

/**
 * Проверяет чата заказа.
 *
 * @param {*} chat
 * @returns {boolean}
 */
function isLeadChat(chat) {
  return chat?.entityType === "lead";
}

/**
 * Проверяет чата факторинга.
 *
 * @param {*} chat
 * @returns {boolean}
 */
function isFactoringChat(chat) {
  return chat?.entityType === "factoring";
}

/**
 * Проверяет чата delivery.
 *
 * @param {*} chat
 * @returns {boolean}
 */
function isDeliveryChat(chat) {
  return chat?.entityType === "delivery";
}

/**
 * Проверяет чата support.
 *
 * @param {*} chat
 * @returns {boolean}
 */
function isSupportChat(chat) {
  return chat?.entityType === "support";
}

/**
 * Проверяет чата real.
 *
 * @param {*} chat
 * @returns {*}
 */
function isRealChat(chat) {
  return isLeadChat(chat) || isFactoringChat(chat) || isDeliveryChat(chat) || isSupportChat(chat);
}

/**
 * Применяет полей сообщения updated.
 *
 * @param {string} message
 * @param {string} apiMessage
 * @returns {object}
 */
function applyUpdatedMessageFields(message, apiMessage) {
  return {
    ...message,
    text: apiMessage?.message ?? message.text,
    isChanged: apiMessage?.is_changed ?? true,
    updatedAt: apiMessage?.updated_at ?? message.updatedAt,
  };
}

/**
 * Дополняет flag deleted сообщения.
 *
 * @param {*} chats
 * @param {string|number} chatId
 * @param {string|number} messageId
 * @param {boolean} isDeleted
 * @returns {Array}
 */
function withMessageDeletedFlag(chats, chatId, messageId, isDeleted) {
  return chats.map((item) =>
    item.id === chatId
      ? {
          ...item,
          messages: item.messages.map((message) =>
            message.id === messageId ? { ...message, isDeleted } : message,
          ),
        }
      : item,
  );
}

/**
 * Объединяет role участника.
 *
 * @param {*} map
 * @param {string|number} participantId
 * @param {string|number} roleId
 * @returns {*}
 */
function mergeParticipantRole(map, participantId, roleId) {
  if (participantId == null || roleId == null) {
    return map;
  }

  if (map?.[participantId] === roleId) {
    return map;
  }

  return { ...(map || {}), [participantId]: roleId };
}

// On chat reopen, the freshly-fetched REST history may be missing messages the
// still-connected WS already appended (or a not-yet-round-tripped own optimistic
// send) — union by id instead of wholesale-replacing, so neither source's
// messages are lost. Fresh REST entries win on id collisions (canonical server
// state); anything only present locally (e.g. a pending own-send) is kept as-is.
/**
 * Вспомогательная функция: current with messages fresh reconcile.
 *
 * @param {*} freshMessages
 * @param {*} currentMessages
 * @returns {Array}
 */
function reconcileFreshMessagesWithCurrent(freshMessages, currentMessages) {
  const freshById = new Map(freshMessages.map((message) => [message.id, message]));

  const extraCurrentMessages = currentMessages.filter(
    (message) => !freshById.has(message.id),
  );

  return [...freshMessages, ...extraCurrentMessages].sort(
    (a, b) => toApiTimestamp(a.createdAt) - toApiTimestamp(b.createdAt),
  );
}

/**
 * Объединяет чатов заказа.
 *
 * @param {*} existingChats
 * @param {*} newLeadChats
 * @returns {*}
 */
function mergeLeadChats(existingChats, newLeadChats) {
  const newById = new Map(newLeadChats.map((chat) => [chat.id, chat]));

  const merged = existingChats.map((chat) => {
    if (!isRealChat(chat) || !newById.has(chat.id)) {
      return chat;
    }

    const incoming = newById.get(chat.id);

    if (chat.messagesLoaded && !incoming.messagesLoaded) {
      // Keep the fully-loaded chat's protected fields (messages, counterpart(s),
      // messagesLoaded, remoteChatId) — a list-preview refetch must never
      // clobber those — but still adopt the preview's row-level metadata so
      // unread count / last-message text don't go stale after this chat has
      // been opened once this session.
      return {
        ...chat,
        unreadCount: incoming.unreadCount,
        lastActivityAt: incoming.lastActivityAt,
        lastMessagePreview: incoming.lastMessagePreview,
      };
    }

    return incoming;
  });

  const existingIds = new Set(existingChats.map((chat) => chat.id));
  const appended = newLeadChats.filter((chat) => !existingIds.has(chat.id));

  return [...merged, ...appended];
}

/**
 * Хранилище виджета чатов: список диалогов, активный чат, отправка и приём сообщений.
 */
export const useChatStore = create((set, get) => ({
  isOpen: false,
  activeCategory: CHAT_CATEGORIES[0].key,
  activeChatId: null,
  chats: [createSupportChat()],
  chatPagination: {},
  chatRequestToken: 0,

  // GAP: no "list all my factoring chats" endpoint — factoring rows only exist once opened this session.
  leadChatsStatus: "idle", // "idle" | "loading" | "loaded" | "error"
  leadChatsError: "",
  leadChatsPage: 0,
  hasMoreLeadChats: true,
  isLoadingMoreLeadChats: false,

  pendingLeadChatLeadId: null,

  toggleWidget: () => {
    const willOpen = !get().isOpen;

    set((state) => ({
      isOpen: !state.isOpen,
      chatRequestToken: willOpen ? state.chatRequestToken : state.chatRequestToken + 1,
    }));

    if (willOpen) {
      // Refresh unread counts / last-message previews every time the panel is
      // reopened, not just on the very first mount this session.
      get().loadLeadChats();
    }
  },

  closeWidget: () => {
    set((state) => ({ isOpen: false, chatRequestToken: state.chatRequestToken + 1 }));
  },

  openChatById: (chatId) => {
    const chat = get().chats.find((item) => item.id === chatId);

    if (!chat) {
      return;
    }

    set({ isOpen: true, activeCategory: chat.categoryKey });
    get().openChat(chatId);
  },

  fetchEntityChatCounterparts: async (entityId, chatType) => {
    try {
      const participantsResponse = await fetchLeadChatParticipantsApi(entityId, chatType);
      const apiParticipants = normalizeLeadChatParticipantsResponse(participantsResponse);
      return buildLeadCounterpartsFromParticipants(apiParticipants, chatType);
    } catch (error) {
      console.error(`Не удалось загрузить участников чата (${chatType}) ${entityId}`, error);
      return [];
    }
  },

  openEntityChat: async (chatType, entityId, counterpart, routeSummary) => {
    const resolvedApiEntityId = entityId;
    const state = get();
    const existingChat = state.chats.find(
      (chat) => chat.entityType === chatType && String(chat.entityId) === String(entityId),
    );

    const activeCategory =
      chatType === "factoring" ? "factorings" : chatType === "delivery" ? "delivery" : "shipments";

    const requestToken = get().chatRequestToken + 1;

    set({ isOpen: true, activeCategory, pendingLeadChatLeadId: entityId, chatRequestToken: requestToken });

    try {
      const [messagesResponse, participantCounterparts] = await Promise.all([
        fetchLeadChatMessagesApi(resolvedApiEntityId, chatType),
        get().fetchEntityChatCounterparts(resolvedApiEntityId, chatType),
      ]);
      const apiMessages = normalizeLeadChatMessagesResponse(messagesResponse);

      const chat = buildLeadChatFromApiMessages(
        {
          leadId: resolvedApiEntityId,
          entityId,
          chatType,
          // stable identity, not overwritten by the live /chat/participants fetch
          counterpart: counterpart || existingChat?.counterpart,
          counterparts:
            participantCounterparts.length > 0
              ? participantCounterparts
              : existingChat?.counterparts,
          routeSummary: routeSummary ?? existingChat?.routeSummary,
        },
        apiMessages,
      );

      set((prevState) => {
        const currentChat = prevState.chats.find((item) => item.id === chat.id);

        // A list-preview entry (messagesLoaded: false) only carries a synthetic
        // "{chat_id}-preview" placeholder message with no authorType — it must
        // never be unioned in as if it were real chat history.
        const currentMessages = currentChat?.messagesLoaded ? currentChat.messages : [];

        const reconciledMessages = reconcileFreshMessagesWithCurrent(
          chat.messages,
          currentMessages,
        );

        const reconciledChat = {
          ...chat,
          messages: reconciledMessages,
          lastActivityAt:
            reconciledMessages[reconciledMessages.length - 1]?.createdAt || chat.lastActivityAt,
          unreadCount: reconciledMessages.filter(
            (message) => message.authorType === "them" && message.isViewed === false,
          ).length,
        };

        return {
          chats: mergeLeadChats(prevState.chats, [reconciledChat]),
          pendingLeadChatLeadId: null,
        };
      });

      if (get().chatRequestToken === requestToken) {
        get().openChatById(chat.id);
      }
    } catch (error) {
      set({ pendingLeadChatLeadId: null });
      notifyError(
        error.response?.data?.message ||
          error.message ||
          (chatType === "factoring"
            ? i18n.t("chat.load.factoringFailed")
            : chatType === "delivery"
              ? i18n.t("chat.load.deliveryFailed")
              : i18n.t("chat.load.leadFailed")),
      );
    }
  },

  openLeadChat: (leadId, counterpart, routeSummary) =>
    get().openEntityChat("lead", leadId, counterpart, routeSummary),

  openFactoringChat: (leadId, counterpart) =>
    get().openEntityChat("factoring", leadId, counterpart),

  // Delivery chats are scoped by the lead's own id — chat_type distinguishes them.
  openDeliveryChat: (leadId, counterpart, routeSummary) =>
    get().openEntityChat("delivery", leadId, counterpart, routeSummary),

  openSupportChat: async () => {
    const requestToken = get().chatRequestToken + 1;

    set({ isOpen: true, activeCategory: "support", chatRequestToken: requestToken });

    try {
      const messagesResponse = await fetchSupportChatMessagesApi(1);
      const apiMessages = normalizeLeadChatMessagesResponse(messagesResponse);

      const chat = buildLeadChatFromApiMessages({ chatType: "support" }, apiMessages);

      set((prevState) => {
        const currentChat = prevState.chats.find((item) => item.id === chat.id);
        const currentMessages = currentChat?.messagesLoaded ? currentChat.messages : [];

        const reconciledMessages = reconcileFreshMessagesWithCurrent(
          chat.messages,
          currentMessages,
        );

        const reconciledChat = {
          ...chat,
          messages: reconciledMessages,
          lastActivityAt:
            reconciledMessages[reconciledMessages.length - 1]?.createdAt || chat.lastActivityAt,
          unreadCount: reconciledMessages.filter(
            (message) => message.authorType === "them" && message.isViewed === false,
          ).length,
        };

        return { chats: mergeLeadChats(prevState.chats, [reconciledChat]) };
      });

      if (get().chatRequestToken === requestToken) {
        get().openChatById(SUPPORT_CHAT_ID);
      }
    } catch (error) {
      notifyError(
        error.response?.data?.message || error.message || i18n.t("chat.load.supportFailed"),
      );
    }
  },

  loadLeadChats: async () => {
    const state = get();

    if (state.leadChatsStatus === "loading") {
      return;
    }

    set({ leadChatsStatus: "loading", leadChatsError: "" });

    try {
      const response = await fetchLeadChatsListApi(1);
      const { entries, meta } = normalizeLeadChatsListResponse(response);
      const chats = entries.map(mapLeadChatListEntryFromApi);
      const currentPage = meta.current_page ?? 1;
      const lastPage = meta.last_page ?? currentPage;

      set((prevState) => ({
        chats: mergeLeadChats(prevState.chats, chats),
        leadChatsStatus: "loaded",
        leadChatsPage: currentPage,
        hasMoreLeadChats: currentPage < lastPage,
      }));
    } catch (error) {
      set({
        leadChatsStatus: "error",
        leadChatsError:
          error.response?.data?.message || error.message || i18n.t("chat.load.listFailed"),
      });
    }
  },

  loadMoreLeadChats: async () => {
    const state = get();

    if (
      state.isLoadingMoreLeadChats ||
      !state.hasMoreLeadChats ||
      state.leadChatsStatus !== "loaded"
    ) {
      return;
    }

    set({ isLoadingMoreLeadChats: true });

    try {
      const nextPage = state.leadChatsPage + 1;
      const response = await fetchLeadChatsListApi(nextPage);
      const { entries, meta } = normalizeLeadChatsListResponse(response);
      const chats = entries.map(mapLeadChatListEntryFromApi);
      const currentPage = meta.current_page ?? nextPage;
      const lastPage = meta.last_page ?? currentPage;

      set((prevState) => ({
        chats: mergeLeadChats(prevState.chats, chats),
        leadChatsPage: currentPage,
        hasMoreLeadChats: currentPage < lastPage,
        isLoadingMoreLeadChats: false,
      }));
    } catch (error) {
      set({ isLoadingMoreLeadChats: false });
      notifyError(
        error.response?.data?.message ||
          error.message ||
          i18n.t("chat.load.moreFailed"),
      );
    }
  },

  setActiveCategory: (categoryKey) => {
    set({ activeCategory: categoryKey, activeChatId: null });
  },

  openChat: (chatId) => {
    const chat = get().chats.find((item) => item.id === chatId);

    set((state) => {
      const loadedCount =
        chat && isRealChat(chat) ? chat.messages.length : CHAT_MESSAGES_PAGE_SIZE;

      return {
        activeChatId: chatId,
        chats: state.chats.map((item) =>
          item.id === chatId ? { ...item, unreadCount: 0 } : item,
        ),
        chatPagination: {
          ...state.chatPagination,
          [chatId]: { loadedCount, isLoadingMore: false },
        },
      };
    });

    if (chat && isRealChat(chat)) {
      get().markLeadChatAsRead(chat.apiEntityId ?? chat.entityId, chat.entityType);
    }
  },

  // UNCONFIRMED: mark-as-read response shape not confirmed (ignored either way).
  markLeadChatAsRead: async (leadId, chatType = "lead") => {
    try {
      if (chatType === "support") {
        await markSupportChatAsReadApi();
      } else {
        await markLeadChatAsReadApi(leadId, chatType);
      }
    } catch (error) {
      console.warn(`Не удалось отметить чат по заказу ${leadId} как прочитанный`, error);
    }
  },

  loadOlderMessages: (chatId) => {
    const state = get();
    const chat = state.chats.find((item) => item.id === chatId);

    if (!chat || isRealChat(chat)) {
      return;
    }

    const pagination = state.chatPagination[chatId] || {
      loadedCount: CHAT_MESSAGES_PAGE_SIZE,
      isLoadingMore: false,
    };

    if (pagination.isLoadingMore || pagination.loadedCount >= chat.messages.length) {
      return;
    }

    set((prevState) => ({
      chatPagination: {
        ...prevState.chatPagination,
        [chatId]: { ...pagination, isLoadingMore: true },
      },
    }));

    setTimeout(() => {
      set((prevState) => {
        const currentPagination = prevState.chatPagination[chatId];
        const currentChat = prevState.chats.find((item) => item.id === chatId);

        if (!currentPagination || !currentChat) {
          return {};
        }

        const nextLoadedCount = Math.min(
          currentPagination.loadedCount + CHAT_MESSAGES_PAGE_SIZE,
          currentChat.messages.length,
        );

        return {
          chatPagination: {
            ...prevState.chatPagination,
            [chatId]: { loadedCount: nextLoadedCount, isLoadingMore: false },
          },
        };
      });
    }, randomLoadDelayMs());
  },

  backToList: () => {
    set({ activeChatId: null });
  },

  sendMessage: async (chatId, text, attachments = []) => {
    const trimmedText = text.trim();

    if (!trimmedText && attachments.length === 0) {
      return;
    }

    const chat = get().chats.find((item) => item.id === chatId);

    if (chat && isRealChat(chat)) {
      await get().sendLeadMessage(chat, trimmedText, attachments);
      return;
    }

    const message = {
      id: createMockMessageId(),
      authorType: "me",
      text: trimmedText,
      createdAt: new Date().toISOString(),
      attachments,
    };

    set((state) => {
      const existingPagination = state.chatPagination[chatId];

      return {
        chats: state.chats.map((item) =>
          item.id === chatId
            ? {
                ...item,
                messages: [...item.messages, message],
                lastActivityAt: message.createdAt,
              }
            : item,
        ),
        chatPagination: existingPagination
          ? {
              ...state.chatPagination,
              [chatId]: {
                ...existingPagination,
                loadedCount: existingPagination.loadedCount + 1,
              },
            }
          : state.chatPagination,
      };
    });
  },

  // UNCONFIRMED: attachment upload not verified end-to-end against a real response.
  sendLeadMessage: async (chat, trimmedText, attachments) => {
    const entityId = chat.apiEntityId ?? chat.entityId;
    const chatType = chat.entityType;
    const tempId = createMockMessageId();

    const optimisticMessage = {
      id: tempId,
      authorType: "me",
      text: trimmedText,
      createdAt: new Date().toISOString(),
      attachments: attachments.map(({ id, fileName, fileType, size, fileUrl }) => ({
        id,
        fileName,
        fileType,
        size,
        fileUrl,
      })),
    };

    set((state) => {
      const existingPagination = state.chatPagination[chat.id];

      return {
        chats: state.chats.map((item) =>
          item.id === chat.id
            ? {
                ...item,
                messages: [...item.messages, optimisticMessage],
                lastActivityAt: optimisticMessage.createdAt,
              }
            : item,
        ),
        chatPagination: existingPagination
          ? {
              ...state.chatPagination,
              [chat.id]: {
                ...existingPagination,
                loadedCount: existingPagination.loadedCount + 1,
              },
            }
          : state.chatPagination,
      };
    });

    try {
      const files = attachments.map((attachment) => attachment.file).filter(Boolean);
      const response =
        chatType === "support"
          ? await sendSupportChatMessageApi(trimmedText, files)
          : await sendLeadChatMessageApi(entityId, trimmedText, files, chatType);
      const apiMessage = normalizeLeadChatMessageResponse(response);
      const realMessage = {
        ...mapLeadChatMessageFromApi(apiMessage, entityId, chatType),
        id: apiMessage?.id ?? tempId,
      };

      set((state) => ({
        chats: state.chats.map((item) => {
          if (item.id !== chat.id) {
            return item;
          }

          // A reopen's REST refetch may have already merged this same message in
          // (by real id) while this send was still in flight — drop the now-stale
          // optimistic placeholder instead of duplicating it.
          const alreadyReconciled = item.messages.some(
            (message) => message.id === realMessage.id && message.id !== tempId,
          );

          return {
            ...item,
            messages: alreadyReconciled
              ? item.messages.filter((message) => message.id !== tempId)
              : item.messages.map((message) =>
                  message.id === tempId ? realMessage : message,
                ),
            participantRoleById: mergeParticipantRole(
              item.participantRoleById,
              realMessage.participantId,
              realMessage.participantRoleId,
            ),
            lastActivityAt: realMessage.createdAt,
          };
        }),
      }));
    } catch (error) {
      set((state) => ({
        chats: state.chats.map((item) =>
          item.id === chat.id
            ? { ...item, messages: item.messages.filter((message) => message.id !== tempId) }
            : item,
        ),
      }));

      notifyError(
        error.response?.data?.message || error.message || i18n.t("chat.message.sendFailed"),
      );
    }
  },

  deleteLeadMessage: async (leadId, messageId, chatType = "lead") => {
    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat) {
      return;
    }

    const apiEntityId = chat.apiEntityId ?? leadId;

    set((state) => ({
      chats: withMessageDeletedFlag(state.chats, chat.id, messageId, true),
    }));

    try {
      if (chatType === "support") {
        await deleteSupportChatMessageApi(messageId);
      } else {
        await deleteLeadChatMessageApi(apiEntityId, messageId, chatType);
      }
    } catch (error) {
      set((state) => ({
        chats: withMessageDeletedFlag(state.chats, chat.id, messageId, false),
      }));

      notifyError(
        error.response?.data?.message || error.message || i18n.t("chat.message.deleteFailed"),
      );
    }
  },

  // UNCONFIRMED: PUT edit endpoint not tested live.
  editLeadMessage: async (leadId, messageId, newText, chatType = "lead") => {
    const trimmedText = newText.trim();

    if (!trimmedText) {
      return;
    }

    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat) {
      return;
    }

    const previousMessage = chat.messages.find((message) => message.id === messageId);

    if (!previousMessage) {
      return;
    }

    const apiEntityId = chat.apiEntityId ?? leadId;

    set((state) => ({
      chats: state.chats.map((item) =>
        item.id === chat.id
          ? {
              ...item,
              messages: item.messages.map((message) =>
                message.id === messageId ? { ...message, text: trimmedText } : message,
              ),
            }
          : item,
      ),
    }));

    try {
      const response =
        chatType === "support"
          ? await editSupportChatMessageApi(messageId, trimmedText)
          : await editLeadChatMessageApi(apiEntityId, messageId, trimmedText, chatType);
      const apiMessage = normalizeLeadChatMessageResponse(response);

      if (apiMessage && typeof apiMessage === "object") {
        set((state) => ({
          chats: state.chats.map((item) =>
            item.id === chat.id
              ? {
                  ...item,
                  messages: item.messages.map((message) =>
                    message.id === messageId
                      ? applyUpdatedMessageFields(message, apiMessage)
                      : message,
                  ),
                }
              : item,
          ),
        }));
      }
    } catch (error) {
      set((state) => ({
        chats: state.chats.map((item) =>
          item.id === chat.id
            ? {
                ...item,
                messages: item.messages.map((message) =>
                  message.id === messageId
                    ? { ...message, text: previousMessage.text }
                    : message,
                ),
              }
            : item,
        ),
      }));

      notifyError(
        error.response?.data?.message || error.message || i18n.t("chat.message.editFailed"),
      );
    }
  },

  // GAP: .message.sent dedupes by id only — a WS event arriving before the sender's own POST response reconciles can briefly duplicate.
  receiveLeadMessageSent: (leadId, apiMessage, chatType = "lead") => {
    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat || !apiMessage?.id) {
      return;
    }

    if (chat.messages.some((message) => message.id === apiMessage.id)) {
      return;
    }

    const incomingMessage = mapLeadChatMessageFromApi(
      apiMessage,
      chat.apiEntityId ?? leadId,
      chatType,
    );

    set((state) => {
      let didAppend = false;

      const chats = state.chats.map((item) => {
        if (item.id !== chat.id) {
          return item;
        }

        if (item.messages.some((message) => message.id === apiMessage.id)) {
          return item;
        }

        const pendingOwnIndex =
          incomingMessage.authorType === "me"
            ? item.messages.findIndex((message) => isPendingOptimisticMessageId(message.id))
            : -1;

        didAppend = pendingOwnIndex === -1;

        const messages = didAppend
          ? [...item.messages, incomingMessage]
          : item.messages.map((message, index) =>
              index === pendingOwnIndex ? incomingMessage : message,
            );

        return {
          ...item,
          messages,
          participantRoleById: mergeParticipantRole(
            item.participantRoleById,
            incomingMessage.participantId,
            incomingMessage.participantRoleId,
          ),
          lastActivityAt: incomingMessage.createdAt || item.lastActivityAt,
        };
      });

      const existingPagination = state.chatPagination[chat.id];

      return {
        chats,
        chatPagination:
          didAppend && existingPagination
            ? {
                ...state.chatPagination,
                [chat.id]: {
                  ...existingPagination,
                  loadedCount: existingPagination.loadedCount + 1,
                },
              }
            : state.chatPagination,
      };
    });
  },

  receiveLeadMessageUpdated: (leadId, apiMessage, chatType = "lead") => {
    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat || !apiMessage?.id) {
      return;
    }

    set((state) => ({
      chats: state.chats.map((item) =>
        item.id === chat.id
          ? {
              ...item,
              messages: item.messages.map((message) =>
                message.id === apiMessage.id
                  ? applyUpdatedMessageFields(message, apiMessage)
                  : message,
              ),
            }
          : item,
      ),
    }));
  },

  receiveLeadMessageDeleted: (leadId, apiMessage, chatType = "lead") => {
    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat || !apiMessage?.id) {
      return;
    }

    set((state) => ({
      chats: withMessageDeletedFlag(state.chats, chat.id, apiMessage.id, true),
    }));
  },

  // Flips isViewed on loaded own messages up to last_read_message_id; skips self-echo.
  receiveLeadMessagesRead: (leadId, participantId, lastReadMessageId, chatType = "lead") => {
    const chat = get().chats.find(
      (item) => item.entityType === chatType && String(item.entityId) === String(leadId),
    );

    if (!chat || lastReadMessageId == null) {
      return;
    }

    const roleId = chat.participantRoleById?.[participantId] ?? null;

    if (roleId === null || roleId === CHAT_ROLE_ID.CUSTOMER) {
      return;
    }

    set((state) => ({
      chats: state.chats.map((item) =>
        item.id === chat.id
          ? {
              ...item,
              messages: item.messages.map((message) =>
                message.authorType === "me" &&
                !message.isViewed &&
                typeof message.id === "number" &&
                message.id <= lastReadMessageId
                  ? { ...message, isViewed: true }
                  : message,
              ),
            }
          : item,
      ),
    }));
  },

  reportChatWsError: (leadId, error, chatType = "lead") => {
    console.warn(`ChatWS: live updates unavailable for ${chatType} chat ${leadId}`, error);
  },

  getActiveChat: () => {
    const { chats, activeChatId } = get();
    return chats.find((chat) => chat.id === activeChatId) || null;
  },
}));
