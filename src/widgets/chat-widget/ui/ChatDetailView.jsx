import { useEffect, useLayoutEffect, useRef, useState } from "react";
// React: useEffect, useLayoutEffect, useRef, useState — локальное состояние, эффекты и
//    мемоизация компонента
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
// MUI: Box, Button, CircularProgress, DialogActions, DialogContent, DialogContentText,
//    DialogTitle, IconButton, TextField, Tooltip, Typography, useTheme — готовые элементы
//    вёрстки
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
// Иконка ArrowBackRounded из набора MUI
import SendRoundedIcon from "@mui/icons-material/SendRounded";
// Иконка SendRounded из набора MUI
import AttachFileRoundedIcon from "@mui/icons-material/AttachFileRounded";
// Иконка AttachFileRounded из набора MUI
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
// Иконка InsertDriveFileOutlined из набора MUI
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
// Иконка DeleteOutlineRounded из набора MUI
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
// Иконка EditOutlined из набора MUI
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
// Иконка CheckRounded из набора MUI
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
// Иконка CloseRounded из набора MUI
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
// Иконка DoneAllRounded из набора MUI
import { useChatStore } from "../model/chat.store";
// useChatStore — глобальное состояние
import { CHAT_ROLE_ID, getChatRoleLabelById } from "../model/chat.mappers";
// CHAT_ROLE_ID, getChatRoleLabelById — приведение ответа API к модели
import {
  CHAT_ATTACHMENT_MAX_COUNT,
  formatFileSize,
  formatRelativeTime,
  getLoadedMessages,
  hasMoreMessages,
  isImageAttachment,
  validateChatAttachmentFile,
} from "../model/chat.helpers";
// CHAT_ATTACHMENT_MAX_COUNT, formatFileSize, formatRelativeTime, getLoadedMessages,
//    hasMoreMessages, isImageAttachment, validateChatAttachmentFile — из chat.helpers
import { createMockAttachmentId } from "../model/chat.mock";
// createMockAttachmentId — мок-данные для режима без бэкенда
import { fetchChatAttachmentBlobApi, fetchSupportChatWsTokenApi } from "../api/chat.api";
// fetchChatAttachmentBlobApi, fetchSupportChatWsTokenApi — запросы к API
import { openLeadChatConnection } from "../lib/chat-ws";
// openLeadChatConnection — из chat-ws
import { notifyError } from "../../../shared/model/notifications.store";
// notifyError — глобальное состояние
import { CounterpartDetailsModal } from "./CounterpartDetailsModal";
// CounterpartDetailsModal — дочерний компонент
import { CounterpartAvatar } from "./CounterpartAvatar";
// CounterpartAvatar — дочерний компонент
import { AppDialog } from "../../../shared/ui/AppDialog";
// AppDialog — дочерний компонент
import {
  saveBlobAsFile,
  saveFileFromUrl,
} from "../../../shared/lib/download-file";
// saveBlobAsFile, saveFileFromUrl — из download-file
import { isNative } from "../../../shared/config/platform";
// isNative — из platform

const LOAD_OLDER_SCROLL_THRESHOLD_PX = 80;
const MARK_AS_READ_DEBOUNCE_MS = 1200;

const FACTORING_SENDER_NAME_COLOR_BY_ROLE_ID = {
  [CHAT_ROLE_ID.FORWARDER]: "secondary.main",
  [CHAT_ROLE_ID.FACTOR]: "success.main",
};

const FACTORING_SENDER_RELABEL_INTERVAL = 8;

// Grouping key is role_id (forwarder/factor are the only two non-own senders).
/**
 * Вычисляет flags подписи sender факторинга.
 *
 * @param {*} messages
 * @returns {*}
 */
function computeFactoringSenderLabelFlags(messages) {
  const shouldShowLabel = new Array(messages.length).fill(false);
  let previousRoleId = undefined;
  let sinceLastLabel = 0;

  messages.forEach((message, index) => {
    if (message.authorType === "me") {
      previousRoleId = undefined;
      sinceLastLabel = 0;
      return;
    }

    const roleId = message.participantRoleId;

    if (roleId !== previousRoleId) {
      shouldShowLabel[index] = true;
      previousRoleId = roleId;
      sinceLastLabel = 0;
      return;
    }

    sinceLastLabel += 1;

    if (sinceLastLabel >= FACTORING_SENDER_RELABEL_INTERVAL) {
      shouldShowLabel[index] = true;
      sinceLastLabel = 0;
    }
  });

  return shouldShowLabel;
}

/**
 * Проверяет вложения backed server.
 *
 * @param {*} attachment
 * @returns {boolean}
 */
function isServerBackedAttachment(attachment) {
  return Boolean(attachment?.chatType);
}

/**
 * Вспомогательная функция: url object вложения use.
 *
 * @param {*} attachment
 * @param {object} options
 * @returns {*}
 */
function useAttachmentObjectUrl(attachment, { enabled }) {
  const [objectUrl, setObjectUrl] = useState(null);
  const [status, setStatus] = useState(enabled ? "loading" : "idle");

  useEffect(() => {
    if (!enabled || !attachment) {
      setObjectUrl(null);
      setStatus("idle");
      return undefined;
    }

    let cancelled = false;
    let createdUrl = null;

    setStatus("loading");
    setObjectUrl(null);

    fetchChatAttachmentBlobApi(attachment)
      .then((blob) => {
        if (cancelled) {
          return;
        }

        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
        setStatus("loaded");
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }

        setStatus("error");
        notifyError(
          error.response?.data?.message ||
            error.message ||
            i18n.t("chat.attachments.fileLoadFailed", { name: attachment.fileName }),
        );
      });

    return () => {
      cancelled = true;

      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, attachment?.leadId, attachment?.id, attachment?.chatType]);

  return { objectUrl, status };
}

/**
 * Компонент вложения.
 *
 * @param {object} props
 * @param {object} [props.attachment]
 * @param {object} [props.onOpen]
 * @returns {JSX.Element}
 */
function ServerImageAttachment({ attachment, onOpen }) {
  const { t } = useTranslation();

  const { objectUrl, status } = useAttachmentObjectUrl(attachment, { enabled: true });

  if (status === "error") {
    return (
      <Box
        sx={{
          width: 220,
          height: 120,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 0.5,
          borderRadius: 1.5,
          backgroundColor: "rgba(0,0,0,0.04)",
        }}
      >
        <InsertDriveFileOutlinedIcon fontSize="small" color="disabled" />
        <Typography sx={{ fontSize: 11 }} color="text.secondary">
          {t("chat.attachments.loadFailed")}
        </Typography>
      </Box>
    );
  }

  if (status !== "loaded" || !objectUrl) {
    return (
      <Box
        sx={{
          width: 220,
          height: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 1.5,
          backgroundColor: "rgba(0,0,0,0.04)",
        }}
      >
        <CircularProgress size={20} />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={objectUrl}
      alt={attachment.fileName}
      onClick={() => onOpen(attachment)}
      sx={{
        display: "block",
        maxWidth: 220,
        maxHeight: 160,
        borderRadius: 1.5,
        cursor: "pointer",
        objectFit: "cover",
      }}
    />
  );
}

/**
 * Компонент вложения файла.
 *
 * @param {object} props
 * @param {object} [props.attachment]
 * @param {object} [props.isMine]
 * @returns {JSX.Element}
 */
function ServerFileAttachment({ attachment, isMine }) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);

    try {
      const blob = await fetchChatAttachmentBlobApi(attachment);

      await saveBlobAsFile(blob, attachment.fileName || "");
    } catch (error) {
      notifyError(
        error.response?.data?.message ||
          error.message ||
          i18n.t("chat.attachments.fileDownloadFailed", { name: attachment.fileName }),
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Box
      component="button"
      type="button"
      onClick={handleDownload}
      disabled={isDownloading}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        px: 1,
        py: 0.75,
        border: "none",
        borderRadius: 1.5,
        textDecoration: "none",
        color: "inherit",
        font: "inherit",
        textAlign: "left",
        cursor: isDownloading ? "default" : "pointer",
        backgroundColor: isMine ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.04)",
        opacity: isDownloading ? 0.7 : 1,
      }}
    >
      {isDownloading ? (
        <CircularProgress size={16} sx={{ color: "inherit" }} />
      ) : (
        <InsertDriveFileOutlinedIcon fontSize="small" />
      )}

      <Box sx={{ minWidth: 0 }}>
        <Typography
          noWrap
          sx={{ fontSize: 12, fontWeight: 600, maxWidth: 160 }}
          title={attachment.fileName}
        >
          {attachment.fileName}
        </Typography>
        {formatFileSize(attachment.size) && (
          <Typography
            sx={{
              fontSize: 10,
              color: isMine ? "rgba(255,255,255,0.75)" : "text.secondary",
            }}
          >
            {formatFileSize(attachment.size)}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

/**
 * Представление подробностей чата.
 *
 * @param {object} props
 * @param {object} [props.chat]
 * @returns {JSX.Element}
 */
export function ChatDetailView({ chat }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isRtl = theme.direction === "rtl";

  const backToList = useChatStore((state) => state.backToList);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const loadOlderMessages = useChatStore((state) => state.loadOlderMessages);
  const deleteLeadMessage = useChatStore((state) => state.deleteLeadMessage);
  const editLeadMessage = useChatStore((state) => state.editLeadMessage);
  const receiveLeadMessageSent = useChatStore((state) => state.receiveLeadMessageSent);
  const receiveLeadMessageUpdated = useChatStore((state) => state.receiveLeadMessageUpdated);
  const receiveLeadMessageDeleted = useChatStore((state) => state.receiveLeadMessageDeleted);
  const receiveLeadMessagesRead = useChatStore((state) => state.receiveLeadMessagesRead);
  const markLeadChatAsRead = useChatStore((state) => state.markLeadChatAsRead);
  const reportChatWsError = useChatStore((state) => state.reportChatWsError);
  const pagination = useChatStore((state) => state.chatPagination[chat.id]);

  const isFactoring = chat.entityType === "factoring";
  const isSupport = chat.entityType === "support";
  const isRealChat =
    chat.entityType === "lead" || isFactoring || chat.entityType === "delivery" || isSupport;

  const headerCounterpart = chat.counterparts?.[0] || chat.counterpart;

  const [draft, setDraft] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [lightboxAttachment, setLightboxAttachment] = useState(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactModalCounterpart, setContactModalCounterpart] = useState(null);
  const [messagePendingDeletion, setMessagePendingDeletion] = useState(null);
  const [isDeletingMessage, setIsDeletingMessage] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingDraft, setEditingDraft] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const pendingScrollAdjustRef = useRef(null);
  const markAsReadTimeoutRef = useRef(null);

  function handleOpenContactModal(counterpart) {
    setContactModalCounterpart(counterpart || chat.counterpart);
    setIsContactModalOpen(true);
  }

  function handleCloseContactModal() {
    setIsContactModalOpen(false);
  }

  async function handleConfirmDeleteMessage() {
    if (!messagePendingDeletion) {
      return;
    }

    setIsDeletingMessage(true);

    try {
      await deleteLeadMessage(chat.entityId, messagePendingDeletion.id, chat.entityType);
    } finally {
      setIsDeletingMessage(false);
      setMessagePendingDeletion(null);
    }
  }

  function handleStartEditMessage(message) {
    setEditingMessageId(message.id);
    setEditingDraft(message.text);
  }

  function handleCancelEditMessage() {
    setEditingMessageId(null);
    setEditingDraft("");
  }

  async function handleSaveEditMessage() {
    if (!editingDraft.trim() || isSavingEdit) {
      return;
    }

    setIsSavingEdit(true);

    try {
      await editLeadMessage(chat.entityId, editingMessageId, editingDraft, chat.entityType);
    } finally {
      setIsSavingEdit(false);
      setEditingMessageId(null);
      setEditingDraft("");
    }
  }

  function handleEditKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSaveEditMessage();
    } else if (event.key === "Escape") {
      event.preventDefault();
      handleCancelEditMessage();
    }
  }

  useEffect(() => {
    setIsContactModalOpen(false);
    setLightboxAttachment(null);
    setMessagePendingDeletion(null);
    setEditingMessageId(null);
    setEditingDraft("");
  }, [chat.id]);

  useEffect(() => {
    if (!editingMessageId) {
      return;
    }

    const editedMessage = chat.messages.find((message) => message.id === editingMessageId);

    if (editedMessage?.isDeleted) {
      setEditingMessageId(null);
      setEditingDraft("");
    }
  }, [chat.messages, editingMessageId]);

  useEffect(() => {
    if (!isRealChat) {
      return undefined;
    }

    const connection = openLeadChatConnection({
      leadId: chat.apiEntityId ?? chat.entityId,
      chatType: chat.entityType,
      fetchToken: isSupport ? fetchSupportChatWsTokenApi : undefined,
      onMessageSent: (message) => {
        receiveLeadMessageSent(chat.entityId, message, chat.entityType);

        const isOwnMessage = message?.participant?.role_id === CHAT_ROLE_ID.CUSTOMER;

        if (isOwnMessage) {
          return;
        }

        // Debounce so a burst of incoming messages while this chat stays open
        // triggers one mark-as-read call after things settle, not one per message.
        if (markAsReadTimeoutRef.current) {
          clearTimeout(markAsReadTimeoutRef.current);
        }

        markAsReadTimeoutRef.current = setTimeout(() => {
          markAsReadTimeoutRef.current = null;
          markLeadChatAsRead(chat.apiEntityId ?? chat.entityId, chat.entityType);
        }, MARK_AS_READ_DEBOUNCE_MS);
      },
      onMessageUpdated: (message) =>
        receiveLeadMessageUpdated(chat.entityId, message, chat.entityType),
      onMessageDeleted: (message) =>
        receiveLeadMessageDeleted(chat.entityId, message, chat.entityType),
      onMessagesRead: (participantId, lastReadMessageId) =>
        receiveLeadMessagesRead(chat.entityId, participantId, lastReadMessageId, chat.entityType),
      onError: (error) => reportChatWsError(chat.entityId, error, chat.entityType),
    });

    return () => {
      connection.close();

      if (markAsReadTimeoutRef.current) {
        clearTimeout(markAsReadTimeoutRef.current);
        markAsReadTimeoutRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.entityId, chat.entityType, isRealChat]);

  const lightboxIsServerBacked = isServerBackedAttachment(lightboxAttachment);
  const { objectUrl: lightboxObjectUrl, status: lightboxStatus } = useAttachmentObjectUrl(
    lightboxAttachment,
    { enabled: lightboxIsServerBacked },
  );
  const lightboxDisplayUrl = lightboxIsServerBacked
    ? lightboxObjectUrl
    : lightboxAttachment?.fileUrl;

  const loadedMessages = getLoadedMessages(chat, pagination);
  const hasMore = hasMoreMessages(chat, pagination);
  const isLoadingMore = pagination?.isLoadingMore ?? false;
  const lastMessageId = loadedMessages[loadedMessages.length - 1]?.id;
  const factoringSenderLabelFlags = isFactoring
    ? computeFactoringSenderLabelFlags(loadedMessages)
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [chat.id, lastMessageId]);

  useLayoutEffect(() => {
    const adjustment = pendingScrollAdjustRef.current;
    const container = scrollContainerRef.current;

    if (!adjustment || !container) {
      return;
    }

    container.scrollTop =
      container.scrollHeight - adjustment.scrollHeight + adjustment.scrollTop;
    pendingScrollAdjustRef.current = null;
  }, [loadedMessages.length]);

  useEffect(() => {
    pendingScrollAdjustRef.current = null;
  }, [chat.id]);

  function handleScroll(event) {
    if (!hasMore || isLoadingMore) {
      return;
    }

    const container = event.currentTarget;

    if (container.scrollTop > LOAD_OLDER_SCROLL_THRESHOLD_PX) {
      return;
    }

    pendingScrollAdjustRef.current = {
      scrollHeight: container.scrollHeight,
      scrollTop: container.scrollTop,
    };

    loadOlderMessages(chat.id);
  }

  function handleFilesSelected(event) {
    const files = Array.from(event.target.files || []);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (files.length === 0) {
      return;
    }

    setPendingAttachments((prevAttachments) => {
      const nextAttachments = [...prevAttachments];

      for (const file of files) {
        if (nextAttachments.length >= CHAT_ATTACHMENT_MAX_COUNT) {
          notifyError(
            t("chat.attachments.maxCount", { count: CHAT_ATTACHMENT_MAX_COUNT }),
          );
          break;
        }

        const validationError = validateChatAttachmentFile(file);

        if (validationError) {
          notifyError(validationError);
          continue;
        }

        nextAttachments.push({
          id: createMockAttachmentId(),
          fileName: file.name,
          fileType: file.type,
          size: file.size,
          fileUrl: URL.createObjectURL(file),
          file,
        });
      }

      return nextAttachments;
    });
  }

  function handleRemovePendingAttachment(attachmentId) {
    setPendingAttachments((prevAttachments) => {
      const target = prevAttachments.find(
        (attachment) => attachment.id === attachmentId,
      );

      if (target) {
        URL.revokeObjectURL(target.fileUrl);
      }

      return prevAttachments.filter(
        (attachment) => attachment.id !== attachmentId,
      );
    });
  }

  function handleSend() {
    if (!draft.trim() && pendingAttachments.length === 0) {
      return;
    }

    sendMessage(chat.id, draft, pendingAttachments);
    setDraft("");
    setPendingAttachments([]);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  const canSend = Boolean(draft.trim()) || pendingAttachments.length > 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1,
          py: 1,
          pt: isNative ? "calc(var(--safe-top) + 8px)" : 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <IconButton
          size={isNative ? "medium" : "small"}
          onClick={backToList}
          aria-label={t("chat.backToList")}
        >
          <ArrowBackRoundedIcon
            fontSize={isNative ? "medium" : "small"}
            sx={{ transform: isRtl ? "scaleX(-1)" : "none" }}
          />
        </IconButton>

        {chat.entityType === "factoring" && chat.counterparts?.length > 1 ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, minWidth: 0, flex: 1 }}>
            {chat.counterparts.map((counterpart, index) => (
              <Box
                key={`${counterpart.name}-${index}`}
                onClick={() => handleOpenContactModal(counterpart)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  minWidth: 0,
                  cursor: "pointer",
                  borderRadius: 1,
                  px: 0.5,
                  mx: -0.5,
                  "&:hover": { backgroundColor: "action.hover" },
                }}
              >
                <CounterpartAvatar counterpart={counterpart} size={24} fontSize={11} />

                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>
                    {counterpart.name}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 10, lineHeight: 1.2 }}>
                    {counterpart.role}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Box
            onClick={() => handleOpenContactModal(headerCounterpart)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
              cursor: "pointer",
              borderRadius: 1,
              px: 0.5,
              mx: -0.5,
              "&:hover": { backgroundColor: "action.hover" },
            }}
          >
            <CounterpartAvatar counterpart={headerCounterpart} size={36} />

            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: isNative ? 15 : 14, fontWeight: 600 }}>
                {headerCounterpart.name}
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: isNative ? 12 : 11 }}>
                {headerCounterpart.role}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      <Box
        ref={scrollContainerRef}
        onScroll={handleScroll}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: 1.5,
          py: 1.5,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        {isLoadingMore && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
            <CircularProgress size={20} />
          </Box>
        )}

        {!hasMore && !isLoadingMore && loadedMessages.length > 0 && (
          <Typography
            color="text.secondary"
            sx={{ fontSize: 11, textAlign: "center", py: 0.5 }}
          >
            {t("chat.conversationStart")}
          </Typography>
        )}

        {loadedMessages.map((message, index) => {
          const isMine = message.authorType === "me";
          const isDeleted = Boolean(message.isDeleted);

          const senderCounterpart =
            isFactoring && !isMine
              ? chat.counterparts?.find(
                  (counterpart) => counterpart.roleId === message.participantRoleId,
                )
              : null;
          const senderLabel =
            isFactoring && !isMine
              ? senderCounterpart?.name ||
                getChatRoleLabelById(message.participantRoleId) ||
                null
              : null;
          const showSenderLabel = senderLabel && Boolean(factoringSenderLabelFlags?.[index]);

          return (
            <Box
              key={message.id}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: isMine ? "flex-end" : "flex-start",
                mt: isFactoring && !isMine && !showSenderLabel ? -0.5 : 0,
              }}
            >
              {showSenderLabel && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.25, px: 0.5 }}>
                  <CounterpartAvatar counterpart={senderCounterpart} size={18} fontSize={9} />
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 700,
                      color:
                        FACTORING_SENDER_NAME_COLOR_BY_ROLE_ID[message.participantRoleId] ||
                        "text.secondary",
                    }}
                  >
                    {senderLabel}
                  </Typography>
                </Box>
              )}

              <Box
                sx={{
                  position: "relative",
                  maxWidth: isNative ? "82%" : "78%",
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  backgroundColor: isMine ? "primary.main" : "grey.100",
                  color: isMine ? "primary.contrastText" : "text.primary",
                  "&:hover .chat-message-actions": {
                    opacity:
                      isMine && isRealChat && !isDeleted && editingMessageId !== message.id
                        ? 1
                        : 0,
                  },
                }}
              >
                {isMine && isRealChat && !isDeleted && editingMessageId !== message.id && (
                  <Box
                    className="chat-message-actions"
                    sx={{
                      position: "absolute",
                      top: -12,
                      right: -12,
                      display: "flex",
                      gap: 0.25,
                      opacity: 0,
                      transition: "opacity 0.15s",
                      backgroundColor: "background.paper",
                      borderRadius: 4,
                      boxShadow: 1,
                    }}
                  >
                    <IconButton
                      size="small"
                      onClick={() => handleStartEditMessage(message)}
                      aria-label={t("chat.message.edit")}
                      sx={{ color: "text.secondary", p: 0.4 }}
                    >
                      <EditOutlinedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setMessagePendingDeletion(message)}
                      aria-label={t("chat.message.delete")}
                      sx={{ color: "text.secondary", p: 0.4 }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Box>
                )}

                {isDeleted ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography
                      sx={{
                        fontSize: isNative ? 14 : 13,
                        fontStyle: "italic",
                        color: isMine ? "rgba(255,255,255,0.75)" : "text.disabled",
                      }}
                    >
                      {t("chat.message.deleted")}
                    </Typography>
                  </Box>
                ) : (
                  <>
                    {message.attachments?.length > 0 && (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 0.75,
                          mb: message.text ? 0.75 : 0,
                        }}
                      >
                        {message.attachments.map((attachment) => {
                          const isServerBacked = isServerBackedAttachment(attachment);

                          if (isImageAttachment(attachment)) {
                            return isServerBacked ? (
                              <ServerImageAttachment
                                key={attachment.id}
                                attachment={attachment}
                                onOpen={setLightboxAttachment}
                              />
                            ) : (
                              <Box
                                key={attachment.id}
                                component="img"
                                src={attachment.fileUrl}
                                alt={attachment.fileName}
                                onClick={() => setLightboxAttachment(attachment)}
                                sx={{
                                  display: "block",
                                  maxWidth: 220,
                                  maxHeight: 160,
                                  borderRadius: 1.5,
                                  cursor: "pointer",
                                  objectFit: "cover",
                                }}
                              />
                            );
                          }

                          if (isServerBacked) {
                            return (
                              <ServerFileAttachment
                                key={attachment.id}
                                attachment={attachment}
                                isMine={isMine}
                              />
                            );
                          }

                          return (
                            <Box
                              key={attachment.id}
                              component="button"
                              type="button"
                              onClick={() =>
                                saveFileFromUrl(
                                  attachment.fileUrl,
                                  attachment.fileName,
                                )
                              }
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                px: 1,
                                py: 0.75,
                                border: "none",
                                cursor: "pointer",
                                textAlign: "left",
                                width: "100%",
                                borderRadius: 1.5,
                                textDecoration: "none",
                                color: "inherit",
                                backgroundColor: isMine
                                  ? "rgba(255,255,255,0.15)"
                                  : "rgba(0,0,0,0.04)",
                              }}
                            >
                              <InsertDriveFileOutlinedIcon fontSize="small" />

                              <Box sx={{ minWidth: 0 }}>
                                <Typography
                                  noWrap
                                  sx={{ fontSize: 12, fontWeight: 600, maxWidth: 160 }}
                                  title={attachment.fileName}
                                >
                                  {attachment.fileName}
                                </Typography>
                                {formatFileSize(attachment.size) && (
                                  <Typography
                                    sx={{
                                      fontSize: 10,
                                      color: isMine
                                        ? "rgba(255,255,255,0.75)"
                                        : "text.secondary",
                                    }}
                                  >
                                    {formatFileSize(attachment.size)}
                                  </Typography>
                                )}
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    )}

                    {editingMessageId === message.id ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <TextField
                          value={editingDraft}
                          onChange={(event) => setEditingDraft(event.target.value)}
                          onKeyDown={handleEditKeyDown}
                          autoFocus
                          size="small"
                          fullWidth
                          multiline
                          maxRows={4}
                          disabled={isSavingEdit}
                          sx={{
                            backgroundColor: "background.paper",
                            borderRadius: 1,
                            "& .MuiInputBase-input": {
                              fontSize: isNative ? 16 : 13,
                              color: "text.primary",
                            },
                          }}
                        />
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={handleCancelEditMessage}
                            disabled={isSavingEdit}
                            aria-label={t("chat.message.cancelEdit")}
                            sx={{
                              color: isMine ? "primary.contrastText" : "text.secondary",
                              p: 0.4,
                            }}
                          >
                            <CloseRoundedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={handleSaveEditMessage}
                            disabled={isSavingEdit || !editingDraft.trim()}
                            aria-label={t("common.actions.saveChanges")}
                            sx={{
                              color: isMine ? "primary.contrastText" : "text.secondary",
                              p: 0.4,
                            }}
                          >
                            <CheckRoundedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      </Box>
                    ) : (
                      message.text && (
                        <Typography sx={{ fontSize: isNative ? 14 : 13, whiteSpace: "pre-wrap" }}>
                          {message.text}
                        </Typography>
                      )
                    )}
                  </>
                )}

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 0.4,
                    mt: 0.5,
                  }}
                >
                  {isMine && !isDeleted && message.isViewed === true && (
                    <Tooltip title={t("chat.message.read")} placement="top" arrow>
                      <DoneAllRoundedIcon
                        sx={{ fontSize: 13, color: "rgba(255,255,255,0.85)" }}
                      />
                    </Tooltip>
                  )}

                  <Typography
                    sx={{
                      fontSize: 10,
                      textAlign: "right",
                      color: isMine ? "rgba(255,255,255,0.75)" : "text.disabled",
                    }}
                  >
                    {formatRelativeTime(message.createdAt)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}

        <div ref={messagesEndRef} />
      </Box>

      <Box
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        {pendingAttachments.length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
              px: 1.5,
              pt: 1.25,
            }}
          >
            {pendingAttachments.map((attachment) => (
              <Box
                key={attachment.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  pl: 0.75,
                  pr: 0.5,
                  py: 0.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 4,
                  backgroundColor: "grey.50",
                  maxWidth: "100%",
                }}
              >
                {isImageAttachment(attachment) ? (
                  <Box
                    component="img"
                    src={attachment.fileUrl}
                    alt={attachment.fileName}
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: "4px",
                      objectFit: "cover",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <InsertDriveFileOutlinedIcon
                    sx={{ fontSize: 16, color: "text.secondary", flexShrink: 0 }}
                  />
                )}

                <Typography
                  noWrap
                  sx={{ fontSize: 11, maxWidth: 110 }}
                  title={attachment.fileName}
                >
                  {attachment.fileName}
                </Typography>

                <IconButton
                  size="small"
                  onClick={() => handleRemovePendingAttachment(attachment.id)}
                  aria-label={t("chat.attachments.remove", { name: attachment.fileName })}
                  sx={{ p: 0.25 }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: isNative ? "flex-end" : "center",
            gap: 1,
            px: 1.5,
            py: 1.5,
            pb: isNative ? "calc(12px + var(--safe-bottom))" : 1.5,
          }}
        >
          <IconButton
            component="label"
            size={isNative ? "medium" : "small"}
            aria-label={t("chat.attachments.attach")}
            sx={isNative ? undefined : { mt: -0.2 }}
          >
            <AttachFileRoundedIcon fontSize={isNative ? "medium" : "small"} />

            <input
              ref={fileInputRef}
              hidden
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx,image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleFilesSelected}
            />
          </IconButton>

          <TextField
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("chat.message.placeholder")}
            size="small"
            fullWidth
            multiline
            maxRows={4}
          />

          <IconButton
            color="primary"
            size={isNative ? "medium" : "small"}
            onClick={handleSend}
            disabled={!canSend}
            aria-label={t("chat.message.send")}
          >
            <SendRoundedIcon
              fontSize={isNative ? "medium" : "small"}
              sx={{ transform: isRtl ? "scaleX(-1)" : "none" }}
            />
          </IconButton>
        </Box>
      </Box>

      <AppDialog
        open={Boolean(lightboxAttachment)}
        onClose={() => setLightboxAttachment(null)}
        maxWidth="md"
        sx={{ zIndex: (theme) => theme.zIndex.snackbar + 1 }}
      >
        <Box
          sx={{
            position: "relative",
            lineHeight: 0,
            minWidth: lightboxIsServerBacked && lightboxStatus !== "loaded" ? 240 : undefined,
            minHeight: lightboxIsServerBacked && lightboxStatus !== "loaded" ? 240 : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconButton
            onClick={() => setLightboxAttachment(null)}
            aria-label={t("chat.attachments.closeImage")}
            sx={{
              position: "absolute",
              top: 4,
              right: 4,
              backgroundColor: "rgba(0,0,0,0.5)",
              color: "common.white",
              "&:hover": { backgroundColor: "rgba(0,0,0,0.65)" },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>

          {lightboxIsServerBacked && lightboxStatus === "loading" && (
            <CircularProgress size={28} sx={{ color: "common.white", m: 4 }} />
          )}

          {lightboxIsServerBacked && lightboxStatus === "error" && (
            <Typography sx={{ color: "common.white", p: 4 }}>
              {t("chat.attachments.imageLoadFailed")}
            </Typography>
          )}

          {lightboxDisplayUrl && (
            <Box
              component="img"
              src={lightboxDisplayUrl}
              alt={t("chat.attachments.view")}
              sx={{ display: "block", maxWidth: "100%", maxHeight: "80vh" }}
            />
          )}
        </Box>
      </AppDialog>

      <CounterpartDetailsModal
        open={isContactModalOpen}
        counterpart={contactModalCounterpart || headerCounterpart}
        onClose={handleCloseContactModal}
      />

      <AppDialog
        open={Boolean(messagePendingDeletion)}
        onClose={() => setMessagePendingDeletion(null)}
        sx={{ zIndex: (theme) => theme.zIndex.snackbar + 1 }}
      >
        <DialogTitle>{t("chat.message.delete")}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t("chat.message.deleteConfirm")}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setMessagePendingDeletion(null)} disabled={isDeletingMessage}>
            {t("common.actions.cancel")}
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDeleteMessage}
            disabled={isDeletingMessage}
          >
            {isDeletingMessage ? t("common.actions.deleting") : t("common.actions.delete")}
          </Button>
        </DialogActions>
      </AppDialog>
    </Box>
  );
}
