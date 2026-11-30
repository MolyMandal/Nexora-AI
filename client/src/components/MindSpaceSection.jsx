"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/Sidebar";
import AssistantCard from "@/components/AssistantCard";
import ChatComposer from "@/components/ChatComposer";
import MessageList from "@/components/MessageList";
import Preferences from "@/components/Preferences";
import AdminDashboard from "@/components/admin/AdminDashboard";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeatureSection from "@/components/FeatureSection";

import {
  getToken,
  createConversation,
  getConversations,
  getMessages,
  sendChatMessage,
  getPreferences,
  updatePreferences,
  updateResponseMode,
  getConversation,
  getCurrentUser,
  updateConversationPin,
  renameConversation,
  updateConversationArchive,
  deleteConversation,
} from "@/services/api";

import { createSocketConnection } from "@/services/socket";

const assistants = [
  {
    name: "Financial Insights",
    description: "Budgets, expenses and financial planning.",
    icon: "▥",
    color: "purple",
  },
  {
    name: "Career Advisor",
    description: "Career paths, resumes and interview preparation.",
    icon: "♙",
    color: "blue",
  },
  {
    name: "Business Analyst",
    description: "Business strategies, reports and insights.",
    icon: "▤",
    color: "cyan",
  },
  {
    name: "Study Assistance",
    description: "Learning, explanations and study support.",
    icon: "▣",
    color: "purple",
  },
  {
    name: "Health & Personal Growth Coach",
    description: "Wellness information and personal development.",
    icon: "♡",
    color: "pink",
  },
  {
    name: "Writing Assistance",
    description: "Emails, content and creative writing.",
    icon: "✎",
    color: "purple",
  },
  {
    name: "Research Analyst",
    description: "Research, information and analysis.",
    icon: "⌕",
    color: "blue",
  },
  {
    name: "Tech & Coding Assistant",
    description: "Programming, debugging and technical guidance.",
    icon: "</>",
    color: "cyan",
  },
];

export default function MindSpaceSection({ embedded = false }) {
  const router = useRouter();

  const socketRef = useRef(null);
  const activeConversationRef = useRef(null);

  const [selectedAssistant, setSelectedAssistant] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [responseMode, setResponseMode] = useState("casual");
  const [isResponseModeSaving, setIsResponseModeSaving] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const [activeNav, setActiveNav] = useState("MindSpace AI");
  const [settingsSection, setSettingsSection] = useState("General");
  const [appLanguage, setAppLanguage] = useState("auto");
  const [sendMessageKey, setSendMessageKey] = useState("enter");

  const [notificationSettings, setNotificationSettings] = useState({
    productUpdates: true,
    chatNotifications: true,
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatError, setChatError] = useState("");

  // User preferences
  const [theme, setTheme] = useState("dark");
  const [assistantName, setAssistantName] = useState("Nexora AI");
  const [isThemeSaving, setIsThemeSaving] = useState(false);

  // Keep latest conversation ID available to socket listeners.
  activeConversationRef.current = conversationId;

  // Load conversations.
  const loadConversations = async () => {
    if (!getToken()) return;

    try {
      const data = await getConversations();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Conversation History Error:", error);

      if (!getToken()) {
        router.push("/login");
      }
    }
  };


  // Pin or unpin a conversation.
  const handlePinConversation = async (id, isPinned) => {
    try {
      const response = await updateConversationPin(id, isPinned);
      if (!response.success) throw new Error("Unable to update pin status.");
      await loadConversations();
    } catch (error) {
      console.error("Pin Conversation Error:", error);
      setChatError(error.message || "Unable to pin conversation.");
    }
  };

  // Rename a conversation.
  const handleRenameConversation = async (id, title) => {
    try {
      const response = await renameConversation(id, title);
      if (!response.success) throw new Error("Unable to rename conversation.");
      setConversations((previous) =>
        previous.map((item) =>
          item._id?.toString() === id?.toString()
            ? { ...item, title: response.conversation?.title || title }
            : item
        )
      );
      await loadConversations();
    } catch (error) {
      console.error("Rename Conversation Error:", error);
      setChatError(error.message || "Unable to rename conversation.");
    }
  };

  // Archive a conversation.
  const handleArchiveConversation = async (id) => {
    try {
      const response = await updateConversationArchive(id, true);
      if (!response.success) throw new Error("Unable to archive conversation.");

      setConversations((previous) =>
        previous.filter((item) => item._id?.toString() !== id?.toString())
      );

      if (conversationId?.toString() === id?.toString()) {
        handleNewChat();
      }

      await loadConversations();
    } catch (error) {
      console.error("Archive Conversation Error:", error);
      setChatError(error.message || "Unable to archive conversation.");
    }
  };

  // Delete a conversation.
  const handleDeleteConversation = async (id) => {
    try {
      const response = await deleteConversation(id);
      if (!response.success) throw new Error("Unable to delete conversation.");

      setConversations((previous) =>
        previous.filter((item) => item._id?.toString() !== id?.toString())
      );

      if (conversationId?.toString() === id?.toString()) {
        handleNewChat();
      }

      await loadConversations();
    } catch (error) {
      console.error("Delete Conversation Error:", error);
      setChatError(error.message || "Unable to delete conversation.");
    }
  };

  // Load initial conversations, user profile and saved preferences.
  useEffect(() => {
    if (!getToken()) return;

    const loadInitialData = async () => {
      await loadConversations();

      // Load logged-in user's profile and role.
      try {
        const profileData = await getCurrentUser();

        if (profileData?.success) {
          setCurrentUser(profileData.user);
        }
      } catch (error) {
        console.error("Load User Profile Error:", error);
      }

      // Load saved preferences.
      try {
        const data = await getPreferences();

        if (data.success && data.preferences) {
          setTheme(data.preferences.theme || "dark");

          setAssistantName(
            data.preferences.assistantName || "Nexora AI"
          );
        }
      } catch (error) {
        console.error("Load User Preferences Error:", error);
      }
    };

    loadInitialData();
  }, []);


  // Socket.IO connection and listeners.
  useEffect(() => {
    if (!getToken()) return;

    const socket = createSocketConnection();
    socketRef.current = socket;

    const handleNewMessage = (data) => {
      const incomingMessage = data?.message || data;
      if (!incomingMessage) return;

      const incomingConversationId =
        data?.conversationId ||
        incomingMessage?.conversationId ||
        incomingMessage?.conversation?._id;

      if (
        incomingConversationId &&
        incomingConversationId.toString() ===
          activeConversationRef.current?.toString()
      ) {
        setMessages((previousMessages) => {
          const exists = previousMessages.some(
            (item) => item._id?.toString() === incomingMessage._id?.toString()
          );
          if (exists) return previousMessages;
          return [...previousMessages, incomingMessage];
        });
      }
    };

    const handleConversationUpdated = async () => {
      try {
        const data = await getConversations();
        setConversations(data.conversations || []);
      } catch (error) {
        console.error("Live Conversation Update Error:", error);
      }
    };

    const handleConnectError = (error) => {
      console.error("Socket Connection Error:", error.message);
    };

    socket.on("new-message", handleNewMessage);
    socket.on("conversation-updated", handleConversationUpdated);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("new-message", handleNewMessage);
      socket.off("conversation-updated", handleConversationUpdated);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

// Join and leave conversation rooms.
useEffect(() => {
  const socket = socketRef.current;

  if (!socket || !conversationId) return;

  socket.emit("join-conversation", conversationId);

  return () => {
    socket.emit("leave-conversation", conversationId);
  };
}, [conversationId]);

// Select an assistant and open its dedicated chat screen.
const handleAssistantClick = (assistant) => {
  setSelectedAssistant(assistant);
  setMessage("");

  setMessages([
    {
      sender: "assistant",
      content: `Hello ${
        currentUser?.name || "there"
      }! I'm your ${assistant.name}. How can I help you today?`,
    },
  ]);

  setConversationId(null);
  setChatError("");
  setActiveNav("MindSpace AI");
};

// Start a new chat.
const handleNewChat = () => {
  setSelectedAssistant(null);
  setMessage("");
  setMessages([]);
  setConversationId(null);
  setResponseMode("casual");
  setIsResponseModeSaving(false);
  setChatError("");
  setActiveNav("MindSpace AI");
};

// Change and save response mode.
const handleResponseModeChange = async (newMode) => {
  if (newMode === responseMode) return;

  setResponseMode(newMode);

  // If a conversation hasn't been created yet,
  // keep the mode locally until the first message.
  if (!conversationId) return;

  try {
    setIsResponseModeSaving(true);
    setChatError("");

    const response = await updateResponseMode(
      conversationId,
      newMode
    );

    if (!response.success) {
      throw new Error("Unable to save response mode.");
    }
  } catch (error) {
    console.error("Response Mode Update Error:", error);

    setChatError(
      error.message || "Unable to save response mode."
    );
  } finally {
    setIsResponseModeSaving(false);
  }
};

// Open Settings.
const handleOpenPreferences = () => {
  if (!getToken()) {
    router.push("/login");
    return;
  }

  setActiveNav("Settings");
  setSettingsSection("General");
  setChatError("");
};

// Save and change theme.
const handleThemeToggle = async () => {
  const newTheme = theme === "dark" ? "light" : "dark";

  try {
    setIsThemeSaving(true);

    const response = await updatePreferences({
      theme: newTheme,
    });

    if (!response.success) {
      throw new Error("Unable to save theme preference.");
    }

    setTheme(newTheme);
    setChatError("");
  } catch (error) {
    console.error("Theme Update Error:", error);

    setChatError(
      error.message || "Unable to update your theme."
    );
  } finally {
    setIsThemeSaving(false);
  }
};

// Open a previous conversation.
const handleSelectConversation = async (id) => {
  if (!getToken()) {
    router.push("/login");
    return;
  }

  if (isLoading || isLoadingHistory) return;

  try {
    setIsLoadingHistory(true);
    setChatError("");
    setMessages([]);
    setMessage("");

    const data = await getMessages(id);

    if (!data.success) {
      throw new Error("Could not load this conversation.");
    }

    // Load the conversation's saved response mode.
    const conversationData = await getConversation(id);

    setResponseMode(
      conversationData.conversation?.responseMode || "casual"
    );

    setConversationId(id);
    setMessages(data.messages || []);
    setActiveNav("All Chats");
    setSelectedAssistant(null);

    document.getElementById("mindspace")?.scrollIntoView({
      behavior: "smooth",
    });
  } catch (error) {
    console.error("Load Conversation Error:", error);

    setChatError(
      error.message || "Unable to load conversation."
    );
  } finally {
    setIsLoadingHistory(false);
  }
};

// Edit a previously sent user message.
const handleEditMessage = (text) => {
  setMessage(text);
  setChatError("");

  // Scroll toward the chat composer.
  setTimeout(() => {
    document
      .getElementById("chat-composer")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
  }, 100);
};

// Check whether the user requests a response style that conflicts with the selected mode.
const checkResponseModeConflict = (text) => {
  const normalizedText = text.toLowerCase();

  const modeKeywords = {
    casual: ["casual", "informal", "friendly", "relaxed"],
    professional: ["professional", "formal", "business-like"],
    creative: ["creative", "imaginative", "storytelling"],
    educational: ["educational", "step-by-step", "teach me"],
    analytical: ["analytical", "structured analysis", "analyze"],
    concise: ["concise", "brief", "short", "to the point"],
  };

  const requestedModes = Object.entries(modeKeywords)
    .filter(([mode, keywords]) =>
      keywords.some((keyword) => normalizedText.includes(keyword))
    )
    .map(([mode]) => mode);

  return requestedModes.some((mode) => mode !== responseMode);
};
  // Send message to Gemini.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || isLoading || isLoadingHistory) return;

    if (checkResponseModeConflict(trimmedMessage)) {
      setChatError(
        `Sorry, you're currently using ${responseMode} mode, so I can't respond in a different style unless you change your Response Mode.`
      );
      return;
    }

    if (!getToken()) {
      router.push("/login");
      return;
    }

    setChatError("");
    setMessage("");
    setIsLoading(true);

    const temporaryId = `temporary-${Date.now()}`;

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        _id: temporaryId,
        sender: "user",
        content: trimmedMessage,
      },
    ]);

    try {
      let activeConversationId = conversationId;

      // Create conversation if needed.
      if (!activeConversationId) {
        const conversationData = await createConversation();

        activeConversationId =
          conversationData.conversation?._id;

        if (!activeConversationId) {
          throw new Error("Could not create a conversation.");
        }

        setConversationId(activeConversationId);
      }

      // Ensure the selected response mode is saved
      // before sending the message to Gemini.
      const modeResponse = await updateResponseMode(
        activeConversationId,
        responseMode
      );

      if (!modeResponse.success) {
        throw new Error("Unable to save response mode.");
      }

      // Send message with the selected assistant.
        const response = await sendChatMessage(
          activeConversationId,
          trimmedMessage,
          selectedAssistant?.name
        );

      if (!response.success || !response.assistantMessage) {
        throw new Error("Gemini did not return a valid response.");
      }

      // Merge REST response without duplicating Socket.IO messages.
      setMessages((previousMessages) => {
        const nextMessages = previousMessages.filter(
          (item) => item._id !== temporaryId
        );

        [response.userMessage, response.assistantMessage].forEach(
          (newMessage) => {
            if (
              newMessage &&
              !nextMessages.some(
                (item) =>
                  item._id?.toString() === newMessage._id?.toString()
              )
            ) {
              nextMessages.push(newMessage);
            }
          }
        );

        return nextMessages;
      });

      // Refresh sidebar history.
      await loadConversations();
    } catch (error) {
      console.error("Chat Error:", error);

      setChatError(
        error.message || "Something went wrong. Please try again."
      );

      setMessages((previousMessages) =>
        previousMessages.filter(
          (item) => item._id !== temporaryId
        )
      );

      setMessage(trimmedMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Theme classes.
  const isLight = theme === "light";

  const dashboardClasses = isLight
    ? "bg-[#F8F7FC] text-[#241B35]"
    : "bg-[#09091B] text-[#F8F7FF]";

  const mutedTextClasses = isLight
    ? "text-[#8B8498]"
    : "text-gray-400";

  const footerClasses = isLight
    ? "border-[#E8E2F0] bg-white text-[#8B8498]"
    : "border-white/10 bg-[#080817] text-gray-500";
      return (
    <>
      {/* HOMEPAGE SECTIONS — ONLY SHOW ON ASSISTANT HUB */}
      {embedded &&
        !selectedAssistant &&
        !conversationId &&
        activeNav === "MindSpace AI" && (
          <>
            <Navbar />
            <Hero />
            <FeatureSection />
          </>
        )}

      <main className="min-h-screen overflow-hidden bg-[#0B0B1E] text-[#F8F7FF]">

      {/* MINDSPACE DASHBOARD */}
      <section
        id="mindspace"
        className={`relative min-h-screen border-t transition-colors duration-300 ${
          isLight
            ? "border-purple-200"
            : "border-purple-400/20"
        } ${dashboardClasses}`}
      >
        <div className="flex min-h-screen">

  {/* SIDEBAR */}
{sidebarOpen &&
  (selectedAssistant ||
    conversationId ||
    activeNav === "All Chats" ||
    activeNav === "History" ||
    activeNav === "Favorites" ||
    activeNav === "Settings" ||
    activeNav === "Preferences" ||
    activeNav === "Admin Dashboard") && (
    <Sidebar
      activeNav={activeNav}
      setActiveNav={setActiveNav}
      onNewChat={handleNewChat}
      onOpenPreferences={handleOpenPreferences}
      conversations={conversations}
      currentConversationId={conversationId}
      onSelectConversation={handleSelectConversation}
      onPinConversation={handlePinConversation}
      onRenameConversation={handleRenameConversation}
      onArchiveConversation={handleArchiveConversation}
      onDeleteConversation={handleDeleteConversation}
      theme={theme}
      userRole={currentUser?.role}
    />
  )}
          {/* MAIN DASHBOARD */}
          <div className="relative flex min-w-0 flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10">

            {/* TOP BAR - HIDE ON MINDSPACE HUB */}
            {selectedAssistant && (
              <div className="mb-8 flex items-center justify-between">

                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    isLight
                      ? "border-[#E8E2F0] text-[#6B6179] hover:bg-[#F0EBFA]"
                      : "border-white/10 text-gray-400 hover:bg-white/5"
                  }`}
                  aria-label="Toggle sidebar"
                >
                  ☰
                </button>

                <div
                  className={`flex items-center gap-4 ${
                    isLight ? "text-[#6B6179]" : "text-gray-300"
                  }`}
                >
                  <button
                    onClick={handleThemeToggle}
                    disabled={isThemeSaving}
                    aria-label="Toggle theme"
                    title={
                      isLight
                        ? "Switch to dark mode"
                        : "Switch to light mode"
                    }
                    className={`rounded-full border px-3 py-2 transition ${
                      isLight
                        ? "border-[#E8E2F0] hover:bg-[#F0EBFA]"
                        : "border-white/10 hover:bg-white/5"
                    }`}
                  >
                    {isThemeSaving
                      ? "..."
                      : isLight
                        ? "☀"
                        : "☾"}
                  </button>

                  <button
                    aria-label="Notifications"
                    className="text-xl"
                  >
                    ♧
                  </button>
                </div>
              </div>
            )}

            {/* ADMIN DASHBOARD */}
            {activeNav === "Admin Dashboard" ? (
              <AdminDashboard theme={theme} />
            ) : activeNav === "Settings" || activeNav === "Preferences" ? (
              <div
                className={`mx-auto w-full max-w-5xl ${
                  isLight ? "text-[#241B35]" : "text-white"
                }`}
              >
                {/* SETTINGS HEADER */}
                <div className="mb-8">
                  <h1 className="text-3xl font-bold sm:text-4xl">
                    Settings
                  </h1>

                  <p className={`mt-2 ${mutedTextClasses}`}>
                    Manage your Nexora AI app preferences.
                  </p>
                </div>

                {/* SETTINGS NAVIGATION */}
<div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">

  {/* SETTINGS SIDEBAR */}
  <div
    className={`h-fit rounded-2xl border p-3 ${
      isLight
        ? "border-gray-200 bg-white"
        : "border-white/10 bg-[#15152D]"
    }`}
  >
    <p
      className={`mb-3 px-3 text-xs font-semibold uppercase tracking-wider ${
        isLight ? "text-gray-400" : "text-gray-500"
      }`}
    >
      App Settings
    </p>

    {["General", "Appearance", "Notifications"].map((section) => (
      <button
        key={section}
        onClick={() => setSettingsSection(section)}
        className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
          settingsSection === section
            ? "bg-gradient-to-r from-[#8157F5] to-[#6034D7] text-white shadow-lg shadow-purple-900/20"
            : isLight
              ? "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
        }`}
      >
        <span className="text-lg">
          {section === "General" && "⚙"}
          {section === "Appearance" && "☼"}
          {section === "Notifications" && "♧"}
        </span>

        {section}
      </button>
    ))}
  </div>

  {/* SETTINGS CONTENT */}
  <div className="min-w-0">

                {/* APPEARANCE */}
                {settingsSection === "Appearance" ? (
                  <Preferences
                    onThemeChange={setTheme}
                    onAssistantNameChange={setAssistantName}
                  />
                ) : settingsSection === "General" ? (

                  /* GENERAL SETTINGS */
<div
  className={`rounded-2xl border p-6 sm:p-8 ${
    isLight
      ? "border-gray-200 bg-white"
      : "border-white/10 bg-[#15152D]"
  }`}
>
  <h2 className="mb-2 text-xl font-semibold">
    General
  </h2>

  <p className={`mb-8 text-sm ${mutedTextClasses}`}>
    Set your app language and other preferences
  </p>

  {/* APP LANGUAGE */}
  <div
    className={`flex flex-col gap-4 border-b py-6 sm:flex-row sm:items-center sm:justify-between ${
      isLight ? "border-gray-200" : "border-white/10"
    }`}
  >
    <div>
      <h3 className="font-medium">App language</h3>
      <p className={`mt-1 text-sm ${mutedTextClasses}`}>
        Choose the language for menus and controls
      </p>
    </div>

    <select
      value={appLanguage}
      onChange={(e) => setAppLanguage(e.target.value)}
      className={`rounded-full border px-4 py-3 outline-none focus:border-purple-400 ${
        isLight
          ? "border-gray-300 bg-white text-gray-900"
          : "border-white/10 bg-[#0D0D20] text-white"
      }`}
    >
      <option value="auto">Auto detect</option>
      <option value="en">English</option>
      <option value="bn">Bengali</option>
      <option value="hi">Hindi</option>
      <option value="es">Spanish</option>
      <option value="fr">French</option>
      <option value="de">German</option>
      <option value="pt">Portuguese</option>
      <option value="it">Italian</option>
      <option value="ar">Arabic</option>
      <option value="zh-CN">Chinese (Simplified)</option>
      <option value="zh-TW">Chinese (Traditional)</option>
      <option value="ja">Japanese</option>
      <option value="ko">Korean</option>
      <option value="ru">Russian</option>
      <option value="ur">Urdu</option>
      <option value="pa">Punjabi</option>
      <option value="ta">Tamil</option>
      <option value="te">Telugu</option>
      <option value="mr">Marathi</option>
      <option value="gu">Gujarati</option>
      <option value="kn">Kannada</option>
      <option value="ml">Malayalam</option>
      <option value="or">Odia</option>
      <option value="as">Assamese</option>
      <option value="ne">Nepali</option>
      <option value="th">Thai</option>
      <option value="vi">Vietnamese</option>
      <option value="id">Indonesian</option>
      <option value="ms">Malay</option>
      <option value="tr">Turkish</option>
      <option value="nl">Dutch</option>
      <option value="el">Greek</option>
      <option value="pl">Polish</option>
      <option value="uk">Ukrainian</option>
      <option value="fa">Persian</option>
      <option value="he">Hebrew</option>
      <option value="sw">Swahili</option>
      <option value="si">Sinhala</option>
      <option value="tl">Filipino</option>
      <option value="sv">Swedish</option>
      <option value="da">Danish</option>
    </select>
  </div>

  {/* SEND MESSAGE */}
  <div
    className={`flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between`}
  >
    <div>
      <h3 className="font-medium">Send message</h3>
      <p className={`mt-1 text-sm ${mutedTextClasses}`}>
        Choose when Enter sends a prompt or inserts a new line
      </p>
    </div>

    <select
      value={sendMessageKey}
      onChange={(e) => setSendMessageKey(e.target.value)}
      className={`rounded-full border px-4 py-3 outline-none focus:border-purple-400 ${
        isLight
          ? "border-gray-300 bg-white text-gray-900"
          : "border-white/10 bg-[#0D0D20] text-white"
      }`}
    >
      <option value="enter">Enter</option>
      <option value="shift-enter">Shift + Enter</option>
    </select>
  </div>
</div>
                ):(
                  /* NOTIFICATION SETTINGS */
                  <div
                    className={`rounded-2xl border p-6 sm:p-8 ${
                      isLight
                        ? "border-gray-200 bg-white"
                        : "border-white/10 bg-[#15152D]"
                    }`}
                  >
                    <h2 className="mb-5 text-xl font-semibold">
                      Notifications
                    </h2>

                    {[
                      {
                        key: "chatNotifications",
                        title: "Chat notifications",
                        desc: "Notify me about activity in my conversations.",
                      },
                      {
                        key: "productUpdates",
                        title: "Product updates",
                        desc: "Keep me informed about new Nexora AI features.",
                      },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className={`mb-4 flex items-center justify-between gap-4 rounded-xl border p-5 ${
                          isLight
                            ? "border-gray-200 bg-gray-50"
                            : "border-white/10 bg-[#0D0D20]"
                        }`}
                      >
                        <div>
                          <p className="font-medium">
                            {item.title}
                          </p>

                          <p className={`mt-1 text-sm ${mutedTextClasses}`}>
                            {item.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={notificationSettings[item.key]}
                          onClick={() =>
                            setNotificationSettings((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                            notificationSettings[item.key]
                              ? "bg-purple-600"
                              : "bg-gray-500"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                              notificationSettings[item.key]
                                ? "left-6"
                                : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    ))}

                    <p className={`text-xs ${mutedTextClasses}`}>
                      Notification preferences currently apply in this session.
                    </p>
                  </div>
                )}
                </div>
                </div>
              </div>
            ) : (
                            <>
                {/* ASSISTANT SELECTION HUB */}
                {!selectedAssistant && !conversationId && (
                  <>
                    {/* MINDSPACE HEADING */}
                    <div className="relative mb-10 text-center">
                      <div
                        className={`absolute left-1/2 top-0 -z-0 h-36 w-72 -translate-x-1/2 rounded-full blur-[90px] ${
                          isLight
                            ? "bg-purple-300/30"
                            : "bg-purple-600/20"
                        }`}
                      />

                      <div className="relative z-10">
                        <div
                          className={`mb-4 inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm ${
                            isLight
                              ? "border-purple-200 bg-purple-50 text-[#7C3AED]"
                              : "border-purple-400/30 bg-purple-500/10 text-[#C8B2FF]"
                          }`}
                        >
                          ✦ &nbsp; {assistantName}
                        </div>

                        <h2
                          className={`text-3xl font-bold sm:text-5xl ${
                            isLight
                              ? "text-[#241B35]"
                              : "text-white"
                          }`}
                        >
                          <span className="gradient-text">
                            MindSpace AI
                          </span>
                        </h2>

                        <p
                          className={`mt-3 text-sm sm:text-base ${mutedTextClasses}`}
                        >
                          Choose your own assistance for your need
                        </p>
                      </div>
                    </div>

                    {/* ASSISTANT CARDS */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      {assistants.map((assistant) => (
                        <AssistantCard
                          key={assistant.name}
                          assistant={assistant}
                          isSelected={
                            selectedAssistant?.name === assistant.name
                          }
                          onClick={() => handleAssistantClick(assistant)}
                          theme={theme}
                        />
                      ))}
                    </div>

                    {/* HISTORY LOADING */}
                    {isLoadingHistory && (
                      <p className="mt-6 text-center text-sm text-purple-500">
                        Loading conversation...
                      </p>
                    )}

                    {/* CHAT ERROR */}
                    {chatError && (
                      <div
                        role="alert"
                        className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                      >
                        {chatError}
                      </div>
                    )}
                  </>
                )}

                              {/* DEDICATED ASSISTANT CHAT */}
                {(selectedAssistant || conversationId) && (
                  <>
                    {/* DEDICATED ASSISTANT CHAT HEADER */}
                    <div className="mb-6 flex items-center gap-4">
                      <button
                        onClick={handleNewChat}
                        className={`rounded-xl border px-4 py-2 transition ${
                          isLight
                            ? "border-[#E8E2F0] hover:bg-[#F0EBFA]"
                            : "border-white/10 hover:bg-white/5"
                        }`}
                      >
                        ← Back
                      </button>

                      <div>
                        <h2 className="text-xl font-semibold">
                          {selectedAssistant?.name || "Previous Conversation"}
                        </h2>

                        <p className={`text-sm ${mutedTextClasses}`}>
                          {selectedAssistant?.description ||
                            "Continue your conversation with Nexora AI."}
                        </p>
                      </div>
                    </div>

                    {/* RESPONSE MODE SELECTOR */}
                    <div
                      className={`mb-5 rounded-2xl border p-4 transition-colors ${
                        isLight
                          ? "border-[#E8E2F0] bg-white"
                          : "border-white/10 bg-white/[0.03]"
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h3
                            className={`text-sm font-semibold ${
                              isLight
                                ? "text-[#241B35]"
                                : "text-white"
                            }`}
                          >
                            ✦ Response Mode
                          </h3>

                          <p className={`mt-1 text-xs ${mutedTextClasses}`}>
                            Customize how Nexora AI responds
                          </p>
                        </div>

                        <span className="text-xs text-purple-500">
                          {isResponseModeSaving ? "Saving..." : " "}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {[
                          {
                            id: "casual",
                            label: "Casual",
                            description: "Friendly",
                            color: "purple",
                          },
                          {
                            id: "professional",
                            label: "Professional",
                            description: "Polished",
                            color: "blue",
                          },
                          {
                            id: "creative",
                            label: "Creative",
                            description: "Imaginative",
                            color: "pink",
                          },
                          {
                            id: "educational",
                            label: "Educational",
                            description: "Step-by-step",
                            color: "green",
                          },
                          {
                            id: "analytical",
                            label: "Analytical",
                            description: "Structured",
                            color: "cyan",
                          },
                          {
                            id: "concise",
                            label: "Concise",
                            description: "Direct",
                            color: "amber",
                          },
                        ].map((mode) => {
                          const isSelected = responseMode === mode.id;

                          return (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() =>
                                handleResponseModeChange(mode.id)
                              }
                              disabled={
                                isLoading ||
                                isLoadingHistory ||
                                isResponseModeSaving
                              }
                              className={`rounded-xl border px-3 py-2 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                                isSelected
                                  ? "border-purple-500 bg-purple-500/15 shadow-sm shadow-purple-500/10"
                                  : isLight
                                    ? "border-[#E8E2F0] hover:border-purple-300 hover:bg-purple-50"
                                    : "border-white/10 hover:border-purple-400/40 hover:bg-white/5"
                              }`}
                            >
                              <span
                                className={`block text-xs font-semibold ${
                                  isSelected
                                    ? "text-purple-500"
                                    : isLight
                                      ? "text-[#241B35]"
                                      : "text-gray-200"
                                }`}
                              >
                                {mode.label}
                              </span>

                              <span
                                className={`mt-1 block text-[10px] ${
                                  isLight
                                    ? "text-[#8B8498]"
                                    : "text-gray-500"
                                }`}
                              >
                                {mode.description}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                                        {/* CHAT ERROR */}
                    {chatError && (
                      <div
                        role="alert"
                        className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                      >
                        {chatError}
                      </div>
                    )}

                    {/* MESSAGE LIST */}
                    <MessageList
                    messages={messages}
                    isLoading={isLoading}
                    theme={theme}
                    onEditMessage={handleEditMessage}
                    />

                    {/* CHAT COMPOSER */}
                    <div id="chat-composer">
                    <ChatComposer
                      message={message}
                      setMessage={setMessage}
                      onSubmit={handleSubmit}
                      selectedAssistant={selectedAssistant}
                      isLoading={isLoading || isLoadingHistory}
                      theme={theme}
                    />
                    </div>

                    {/* DISCLAIMER */}
                    <p
                      className={`mt-3 text-center text-[10px] ${
                        isLight
                          ? "text-[#9B93A8]"
                          : "text-gray-600"
                      }`}
                    >
                      Nexora AI can make mistakes. Verify important information.
                    </p>
                                    </>
                )}
              </>
            )}
          </div>
        </div>
      </section>
      </main>
    </>
  );
}