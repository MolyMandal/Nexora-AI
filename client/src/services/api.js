const API_BASE_URL = "https://nexora-ai-backend-dpum.onrender.com/api";

// Get the saved JWT token
export const getToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("nexora_token");
};

// Common API request function
export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  // Allow more time for Gemini AI responses
  const timeoutMs = endpoint.startsWith("/ai/")
    ? 60000
    : 15000;

  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const { timeoutMs: ignoredTimeout, signal, ...fetchOptions } = options;

    // Support an optional external abort signal
    if (signal) {
      if (signal.aborted) {
        controller.abort();
      } else {
        signal.addEventListener(
          "abort",
          () => controller.abort(),
          { once: true }
        );
      }
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...fetchOptions.headers,
      },
    });

    // Safely handle empty or non-JSON responses
    const responseText = await response.text();

    let data = {};

    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("The server returned an invalid response.");
      }
    }

    // Handle unauthorized access
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("nexora_token");
        localStorage.removeItem("nexora_user");
      }

      throw new Error(
        data.message || "Your session has expired. Please log in again."
      );
    }

    // Handle other HTTP errors
    if (!response.ok) {
      throw new Error(
        data.message || `Request failed with status ${response.status}.`
      );
    }

    return data;

  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        endpoint.startsWith("/ai/")
          ? "The AI response is taking too long. Please try again."
          : "The request timed out. Please try again."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to Nexora AI server. Please check your connection."
      );
    }

    throw error;

  } finally {
    clearTimeout(timeoutId);
  }
};

// Create a new conversation
export const createConversation = async () => {
  return apiRequest("/conversations", {
    method: "POST",
    body: JSON.stringify({}),
  });
};

// Get all conversations
export const getConversations = async () => {
  return apiRequest("/conversations");
};

// Get one conversation
export const getConversation = async (conversationId) => {
  return apiRequest(`/conversations/${conversationId}`);
};

// Send a message to Gemini with the selected assistant
export const sendChatMessage = async (
  conversationId,
  message,
  assistantName
) => {
  return apiRequest("/ai/chat", {
    method: "POST",
    body: JSON.stringify({
      conversationId,
      message,
      assistantName,
    }),
  });
};

// Get messages belonging to a conversation
export const getMessages = async (conversationId) => {
  return apiRequest(`/messages/${conversationId}`);
};

// Get user preferences
export const getPreferences = async () => {
  return apiRequest("/auth/preferences");
};

// Update user preferences
export const updatePreferences = async (preferences) => {
  return apiRequest("/auth/preferences", {
    method: "PUT",
    body: JSON.stringify(preferences),
  });
};

// Rate an AI response
export const rateMessage = async (messageId, rating) => {
  return apiRequest(`/messages/${messageId}/feedback`, {
    method: "POST",
    body: JSON.stringify({ rating }),
  });
};

// Update conversation response mode
export const updateResponseMode = async (conversationId, responseMode) => {
  return apiRequest(`/conversations/${conversationId}/response-mode`, {
    method: "PUT",
    body: JSON.stringify({ responseMode }),
  });
};

// Get logged-in user's profile
export const getCurrentUser = async () => {
  return apiRequest("/auth/me");
};

// Get Admin Dashboard overview analytics
export const getAdminOverview = async () => {
  return apiRequest("/admin/overview");
};

// Pin or unpin a conversation
export const updateConversationPin = async (
  conversationId,
  isPinned
) => {
  return apiRequest(`/conversations/${conversationId}/pin`, {
    method: "PUT",
    body: JSON.stringify({ isPinned }),
  });
};

// Rename a conversation
export const renameConversation = async (
  conversationId,
  title
) => {
  return apiRequest(`/conversations/${conversationId}/rename`, {
    method: "PUT",
    body: JSON.stringify({ title }),
  });
};

// Archive or unarchive a conversation
export const updateConversationArchive = async (
  conversationId,
  isArchived
) => {
  return apiRequest(`/conversations/${conversationId}/archive`, {
    method: "PUT",
    body: JSON.stringify({ isArchived }),
  });
};

// Delete a conversation
export const deleteConversation = async (conversationId) => {
  return apiRequest(`/conversations/${conversationId}`, {
    method: "DELETE",
  });
};

// ===============================
// SHARE CONVERSATION
// ===============================

// Create or retrieve a share link
export const shareConversation = async (conversationId) => {
  return apiRequest(`/share/conversation/${conversationId}`, {
    method: "POST",
  });
};

// Revoke a share link
export const revokeShareLink = async (conversationId) => {
  return apiRequest(`/share/conversation/${conversationId}`, {
    method: "DELETE",
  });
};

// Fetch a publicly shared conversation
// This request does NOT require authentication
export const getSharedConversation = async (shareToken) => {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(
      `${API_BASE_URL}/share/${encodeURIComponent(shareToken)}`,
      {
        method: "GET",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const responseText = await response.text();

    let data = {};

    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("The server returned an invalid response.");
      }
    }

    if (!response.ok) {
      throw new Error(
        data.message || "This shared conversation is unavailable."
      );
    }

    return data;

  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The shared conversation request timed out.");
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to Nexora AI server. Please check your connection."
      );
    }

    throw error;

  } finally {
    clearTimeout(timeoutId);
  }
};
