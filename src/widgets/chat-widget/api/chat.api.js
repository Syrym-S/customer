import { apiClient } from "../../../shared/api/api-client";
// apiClient — из api-client

/**
 * @param {string|number} entityId
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function fetchLeadChatMessagesApi(entityId, chatType = "lead") {
  const response = await apiClient.get(
    `/customer/v1/leads/${entityId}/chat/messages`,
    { params: { chat_type: chatType } },
  );

  return response.data;
}

/**
 * @param {number} [page]
 * @returns {Promise<object>}
 */
export async function fetchLeadChatsListApi(page = 1) {
  const response = await apiClient.get("/customer/v1/chats", {
    params: { page },
  });

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<object>}
 */
export async function fetchLeadChatWsTokenApi(leadId, chatType = "lead", { signal } = {}) {
  const response = await apiClient.get(
    `/customer/v1/leads/${leadId}/chat/token`,
    { params: { chat_type: chatType }, signal },
  );

  return response.data;
}

// UNCONFIRMED: file[] multipart attachment upload not verified end-to-end against a real
//    response.
/**
 * @param {string|number} entityId
 * @param {string} text
 * @param {File[]} [attachments]
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function sendLeadChatMessageApi(entityId, text, attachments = [], chatType = "lead") {
  const message = (text ?? "").trim();

  if (attachments.length === 0) {
    const response = await apiClient.post(
      `/customer/v1/leads/${entityId}/chat/messages`,
      { chat_type: chatType, message },
    );

    return response.data;
  }

  const formData = new FormData();
  formData.append("chat_type", chatType);

  // UNCONFIRMED: omitting empty message field (vs sending '') not verified to fix the 400 error it worked around.
  if (message) {
    formData.append("message", message);
  }

  for (const file of attachments) {
    formData.append("file[]", file);
  }

  const response = await apiClient.post(
    `/customer/v1/leads/${entityId}/chat/messages`,
    formData,
  );

  return response.data;
}

/**
 * @param {string|number} entityId
 * @param {string|number} attachmentId
 * @param {string} [chatType]
 * @returns {Promise<Blob>}
 */
export async function fetchLeadChatAttachmentBlobApi(entityId, attachmentId, chatType = "lead") {
  const response = await apiClient.get(
    `/customer/v1/leads/${entityId}/chat/attachments/${attachmentId}`,
    { params: { chat_type: chatType }, responseType: "blob" },
  );

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string|number} messageId
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function deleteLeadChatMessageApi(leadId, messageId, chatType = "lead") {
  const response = await apiClient.delete(
    `/customer/v1/leads/${leadId}/chat/messages/${messageId}`,
    { params: { chat_type: chatType } },
  );

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string|number} messageId
 * @param {string} newText
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function editLeadChatMessageApi(leadId, messageId, newText, chatType = "lead") {
  const response = await apiClient.put(
    `/customer/v1/leads/${leadId}/chat/messages/${messageId}`,
    { message: newText },
    { params: { chat_type: chatType } },
  );

  return response.data;
}

// UNCONFIRMED: response shape not confirmed (not parsed, body ignored either way).
/**
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function markLeadChatAsReadApi(leadId, chatType = "lead") {
  const response = await apiClient.post(
    `/customer/v1/leads/${leadId}/chat/messages/read`,
    { chat_type: chatType },
  );

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string} [chatType]
 * @returns {Promise<object>}
 */
export async function fetchLeadChatParticipantsApi(leadId, chatType = "lead") {
  const response = await apiClient.get(
    `/customer/v1/leads/${leadId}/chat/participants`,
    { params: { chat_type: chatType } },
  );

  return response.data;
}

/**
 * @param {number} [page]
 * @returns {Promise<object>}
 */
export async function fetchSupportChatMessagesApi(page = 1) {
  const response = await apiClient.get("/customer/v1/support-chat/messages", {
    params: { page },
  });

  return response.data;
}

/**
 * @param {string} text
 * @param {File[]} [attachments]
 * @returns {Promise<object>}
 */
export async function sendSupportChatMessageApi(text, attachments = []) {
  const message = (text ?? "").trim();

  if (attachments.length === 0) {
    const response = await apiClient.post("/customer/v1/support-chat/messages", { message });

    return response.data;
  }

  const formData = new FormData();

  if (message) {
    formData.append("message", message);
  }

  for (const file of attachments) {
    formData.append("file[]", file);
  }

  const response = await apiClient.post("/customer/v1/support-chat/messages", formData);

  return response.data;
}

/**
 * @param {string|number} messageId
 * @param {string} newText
 * @returns {Promise<object>}
 */
export async function editSupportChatMessageApi(messageId, newText) {
  const response = await apiClient.put(
    `/customer/v1/support-chat/messages/${messageId}`,
    { message: newText },
  );

  return response.data;
}

/**
 * @param {string|number} messageId
 * @returns {Promise<object>}
 */
export async function deleteSupportChatMessageApi(messageId) {
  const response = await apiClient.delete(`/customer/v1/support-chat/messages/${messageId}`);

  return response.data;
}

/**
 * @returns {Promise<object>}
 */
export async function markSupportChatAsReadApi() {
  const response = await apiClient.post("/customer/v1/support-chat/messages/read");

  return response.data;
}

/**
 * @param {string|number} attachmentId
 * @returns {Promise<Blob>}
 */
export async function fetchSupportChatAttachmentBlobApi(attachmentId) {
  const response = await apiClient.get(
    `/customer/v1/support-chat/attachments/${attachmentId}`,
    { responseType: "blob" },
  );

  return response.data;
}

/**
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<object>}
 */
export async function fetchSupportChatWsTokenApi({ signal } = {}) {
  const response = await apiClient.get("/customer/v1/support-chat/token", { signal });

  return response.data;
}

/**
 * @param {object} attachment
 * @returns {Promise<Blob>}
 */
export async function fetchChatAttachmentBlobApi(attachment) {
  if (attachment?.chatType === "support") {
    return fetchSupportChatAttachmentBlobApi(attachment.id);
  }

  return fetchLeadChatAttachmentBlobApi(attachment.leadId, attachment.id, attachment.chatType);
}
