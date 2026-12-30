import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Badge, Button, CircularProgress } from "@mui/material";
// MUI: Badge, Button, CircularProgress — готовые элементы вёрстки
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
// Иконка ChatBubbleOutlineRounded из набора MUI
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов

import { useChatStore } from "../../../chat-widget/model/chat.store";
// useChatStore — глобальное состояние
import {
  getEntityChats,
  getTotalUnreadCount,
} from "../../../chat-widget/model/chat.helpers";
// getEntityChats, getTotalUnreadCount — из chat.helpers
import { fetchCustomerFactoringById } from "../../api/factorings.api";
// fetchCustomerFactoringById — запросы к API
import { getFactoringLeadId } from "../../model/factorings.helpers";
// getFactoringLeadId — из factorings.helpers
import { notifyError } from "../../../../shared/model/notifications.store";
// notifyError — глобальное состояние
import { truncateId } from "../../../../shared/helpers/data-grid.helpers";
// truncateId — из data-grid.helpers

/**
 * Кнопка чата факторинга.
 *
 * @param {object} props
 * @param {string|number} props.factoringId
 * @param {object} [props.factoring]
 * @param {Function} [props.onClose]
 * @returns {JSX.Element}
 */
export function FactoringChatButton({ factoringId, factoring, onClose }) {
  const { t } = useTranslation();

  const chats = useChatStore((state) => state.chats);
  const openFactoringChat = useChatStore((state) => state.openFactoringChat);
  const [isResolvingChat, setIsResolvingChat] = useState(false);

  const knownLeadId = getFactoringLeadId(factoring);

  const factoringUnreadCount = getTotalUnreadCount(
    getEntityChats(chats, "factoring", knownLeadId),
  );

  async function handleClick() {
    if (isResolvingChat) {
      return;
    }

    if (knownLeadId) {
      onClose?.();
      openFactoringChat(knownLeadId, { name: t("factorings.details.number", { id: truncateId(knownLeadId) }), role: t("factorings.titleSingular") });
      return;
    }

    setIsResolvingChat(true);

    try {
      const details = await fetchCustomerFactoringById(factoringId);
      const leadId = getFactoringLeadId(details);

      if (!leadId) {
        throw new Error(t("factorings.chat.leadNotResolved"));
      }

      onClose?.();
      openFactoringChat(leadId, { name: t("factorings.details.number", { id: truncateId(leadId) }), role: t("factorings.titleSingular") });
    } catch (error) {
      notifyError(
        error.response?.data?.message ||
          error.message ||
          t("factorings.chat.openFailed"),
      );
    } finally {
      setIsResolvingChat(false);
    }
  }

  return (
    <Button
      variant="outlined"
      startIcon={
        isResolvingChat ? (
          <CircularProgress size={16} />
        ) : (
          <Badge
            badgeContent={factoringUnreadCount}
            color="error"
            invisible={factoringUnreadCount === 0}
          >
            <ChatBubbleOutlineRoundedIcon fontSize="small" />
          </Badge>
        )
      }
      onClick={handleClick}
      disabled={isResolvingChat}
    >
      {t("factorings.chat.action")}
    </Button>
  );
}

FactoringChatButton.propTypes = {
  factoringId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    .isRequired,
  factoring: PropTypes.object,
  onClose: PropTypes.func,
};
