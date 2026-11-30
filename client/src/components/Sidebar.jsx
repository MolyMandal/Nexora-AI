
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { shareConversation } from "@/services/api";

export default function Sidebar({
  activeNav,
  setActiveNav,
  onNewChat,
  onOpenPreferences,
  conversations = [],
  currentConversationId,
  onSelectConversation,
  onPinConversation,
  onRenameConversation,
  onArchiveConversation,
  onDeleteConversation,
  theme = "dark",
  userRole,
}) {
  const isLight = theme === "light";
  const router = useRouter();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountUser, setAccountUser] = useState(null);
  const [openConversationMenu, setOpenConversationMenu] = useState(null);
  const [editingConversationId, setEditingConversationId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const accountMenuRef = useRef(null);
  const conversationMenuRef = useRef(null);

  // Load saved user information
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("nexora_user");

      if (savedUser) {
        setAccountUser(JSON.parse(savedUser));
      }
    } catch {
      setAccountUser(null);
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target) &&
        (!conversationMenuRef.current ||
          !conversationMenuRef.current.contains(event.target))
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const accountName =
    accountUser?.name ||
    accountUser?.username ||
    "My Account";

  const accountEmail =
    accountUser?.email ||
    "Nexora AI User";

  const initials = accountName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navigationItems = [
    ["▦", "MindSpace AI"],
    ["▤", "All Chats"],
    ["☆", "Favorites"],
    ["◷", "History"],
    ...(userRole === "admin" ? [["♙", "Admin Dashboard"]] : []),
  ];

  const activeItemClass = isLight
    ? "border-l-2 border-purple-600 bg-purple-100 text-purple-800"
    : "border-l-2 border-purple-400 bg-purple-500/20 text-white";

  const inactiveItemClass = isLight
    ? "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
    : "text-gray-400 hover:bg-white/5 hover:text-white";

  // Navigate to Profile
  const handleProfile = () => {
    setAccountMenuOpen(false);
    router.push("/profile");
  };

  // Open Settings using the existing parent handler
  const handleSettings = () => {
    setAccountMenuOpen(false);
    onOpenPreferences?.();
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("nexora_token");
    localStorage.removeItem("nexora_user");

    setAccountMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <aside
      className={`flex w-64 shrink-0 flex-col border-r p-5 ${
        isLight
          ? "border-gray-200 bg-white text-[#241B35]"
          : "border-white/10 bg-[#080817] text-white"
      }`}
    >
      {/* BRAND */}
<a href="#home" className="mb-6 flex justify-center">
  <img
    src="/nexora-logo.png"
    alt="Nexora AI"
    className="w-full max-w-[220px] rounded-xl object-contain"
  />
</a>

      {/* NEW CHAT */}
      <button
        onClick={onNewChat}
        className="mb-6 rounded-xl bg-gradient-to-r from-[#956BFF] to-[#6438DB] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 transition hover:brightness-110"
      >
        + New Chat
      </button>

      {/* NAVIGATION */}
      <div className="space-y-2 text-sm">
        {navigationItems.map(([icon, label]) => (
          <button
            key={label}
            onClick={() => setActiveNav(label)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
              activeNav === label
                ? activeItemClass
                : inactiveItemClass
            }`}
          >
            <span className="text-lg text-[#956BFF]">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {/* RECENT CHATS */}
      <div
        className={`mt-8 min-h-0 flex-1 overflow-y-auto border-t pt-5 ${
          isLight ? "border-gray-200" : "border-white/10"
        }`}
      >
        <p
          className={`mb-4 text-xs ${
            isLight ? "text-gray-500" : "text-gray-500"
          }`}
        >
          Recent Conversations
        </p>

        {conversations.length === 0 ? (
          <p
            className={`text-xs ${
              isLight ? "text-gray-400" : "text-gray-600"
            }`}
          >
            No conversations yet.
          </p>
        ) : (
          [...conversations]
            .sort(
              (a, b) =>
                Number(Boolean(b.isPinned || b.pinned)) -
                Number(Boolean(a.isPinned || a.pinned))
            )
            .map((conversation) => {
              const isPinned = Boolean(
                conversation.isPinned || conversation.pinned
              );

              const menuOpen =
                openConversationMenu === conversation._id;

              const itemTextClass = isLight
                ? "text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                : "text-gray-200 hover:bg-white/5 hover:text-purple-300";

              const menuClass = isLight
                ? "border-gray-200 bg-white text-gray-700 shadow-gray-300/30"
                : "border-white/10 bg-[#15152D] text-gray-200 shadow-purple-950/40";

              const handleRename = () => {
                const newTitle = window.prompt(
                  "Rename conversation",
                  conversation.title || "New Conversation"
                );

                if (newTitle && newTitle.trim()) {
                  onRenameConversation?.(
                    conversation._id,
                    newTitle.trim()
                  );
                }

                setOpenConversationMenu(null);
              };

              // SHARE CONVERSATION
              const handleShare = async () => {
                try {
                  // Request the public share link from the backend
                  const data = await shareConversation(
                    conversation._id
                  );

                  const shareUrl = data.shareUrl;

                  if (!shareUrl) {
                    throw new Error(
                      "The server did not return a share link."
                    );
                  }

                  // Use native sharing if supported
                  if (navigator.share) {
                    await navigator.share({
                      title:
                        conversation.title ||
                        "Nexora AI conversation",
                      url: shareUrl,
                    });
                  } else {
                    // Fallback: copy the public link
                    await navigator.clipboard.writeText(shareUrl);

                    window.alert(
                      "Public share link copied successfully!"
                    );
                  }
                } catch (error) {
                  if (error?.name !== "AbortError") {
                    console.error("Share error:", error);

                    window.alert(
                      error.message ||
                        "Unable to share this conversation."
                    );
                  }
                }

                setOpenConversationMenu(null);
              };

              return (
                <div
                  key={conversation._id}
                  className="relative mb-2"
                  ref={menuOpen ? conversationMenuRef : null}
                >
                  {editingConversationId === conversation._id ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();

                        if (editingTitle.trim()) {
                          onRenameConversation?.(
                            conversation._id,
                            editingTitle.trim()
                          );
                        }

                        setEditingConversationId(null);
                        setEditingTitle("");
                      }}
                      className="flex items-center gap-2 rounded-lg px-2 py-2"
                    >
                      <input
                        autoFocus
                        value={editingTitle}
                        onChange={(event) =>
                          setEditingTitle(event.target.value)
                        }
                        className={`min-w-0 flex-1 rounded-md border px-2 py-1 text-xs outline-none ${
                          isLight
                            ? "border-gray-300 bg-white"
                            : "border-white/10 bg-[#111124] text-white"
                        }`}
                      />

                      <button
                        type="submit"
                        className="text-xs text-purple-500"
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingConversationId(null)
                        }
                        className="text-xs opacity-70"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div
                      className={`group flex items-center gap-1 rounded-lg px-2 py-1 transition ${
                        currentConversationId === conversation._id
                          ? isLight
                            ? "bg-purple-100 text-purple-800"
                            : "bg-purple-500/20 text-purple-200"
                          : isLight
                            ? "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
                            : "text-gray-400 hover:bg-white/5 hover:text-purple-300"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onSelectConversation?.(conversation._id)
                        }
                        className="min-w-0 flex-1 truncate py-1.5 text-left text-xs"
                        title={
                          conversation.title || "New Conversation"
                        }
                      >
                        ◌ &nbsp;{" "}
                        {conversation.title || "New Conversation"}
                      </button>

                      <button
                        type="button"
                        aria-label={
                          isPinned
                            ? "Unpin conversation"
                            : "Pin conversation"
                        }
                        title={
                          isPinned ? "Unpin chat" : "Pin chat"
                        }
                        onClick={() =>
                          onPinConversation?.(
                            conversation._id,
                            !isPinned
                          )
                        }
                        className={`shrink-0 rounded-md p-1.5 transition ${
                          isPinned
                            ? "text-purple-400"
                            : "opacity-0 group-hover:opacity-100"
                        } ${
                          isLight
                            ? "hover:bg-purple-100"
                            : "hover:bg-white/10"
                        }`}
                      >
                        <span className="text-sm">
                          {isPinned ? "📌" : "⌖"}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label="Conversation options"
                        title="More options"
                        onClick={() =>
                          setOpenConversationMenu(
                            menuOpen ? null : conversation._id
                          )
                        }
                        className={`shrink-0 rounded-md px-1.5 py-1 text-lg leading-none transition ${
                          menuOpen
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        } ${
                          isLight
                            ? "hover:bg-purple-100"
                            : "hover:bg-white/10"
                        }`}
                      >
                        ⋯
                      </button>
                    </div>
                  )}

                  {/* CONVERSATION MENU */}
                  {menuOpen && (
                    <div
                      className={`absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded-xl border shadow-xl ${menuClass}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingConversationId(
                            conversation._id
                          );
                          setEditingTitle(
                            conversation.title || "New Conversation"
                          );
                          setOpenConversationMenu(null);
                        }}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs ${itemTextClass}`}
                      >
                        ✎ <span>Rename</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShare}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs ${itemTextClass}`}
                      >
                        ↗ <span>Share</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onArchiveConversation?.(
                            conversation._id
                          );
                          setOpenConversationMenu(null);
                        }}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs ${itemTextClass}`}
                      >
                        ▣ <span>Archive</span>
                      </button>

                      <div
                        className={`border-t ${
                          isLight
                            ? "border-gray-200"
                            : "border-white/10"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Delete this conversation permanently?"
                              )
                            ) {
                              onDeleteConversation?.(
                                conversation._id
                              );
                            }

                            setOpenConversationMenu(null);
                          }}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs text-red-400 hover:bg-red-500/10"
                        >
                          ⌫ <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>

      {/* PREFERENCES */}
      <div
        className={`border-t py-4 ${
          isLight ? "border-gray-200" : "border-white/10"
        }`}
      >
        <button
          onClick={() => {
            onOpenPreferences?.();
          }}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
            activeNav === "Preferences"
              ? activeItemClass
              : inactiveItemClass
          }`}
        >
          <span className="text-lg text-[#956BFF]">⚙</span>
          Preferences
        </button>
      </div>

      {/* ACCOUNT SECTION */}
      <div
        ref={accountMenuRef}
        className={`relative mt-auto border-t pt-4 ${
          isLight ? "border-gray-200" : "border-white/10"
        }`}
      >
        {/* ACCOUNT DROPDOWN */}
        {accountMenuOpen && (
          <div
            className={`absolute bottom-full left-0 z-50 mb-3 w-full overflow-hidden rounded-2xl border shadow-2xl ${
              isLight
                ? "border-gray-200 bg-white shadow-gray-300/30"
                : "border-white/10 bg-[#15152D] shadow-purple-950/40"
            }`}
          >
            {/* USER DETAILS */}
            <div
              className={`flex items-center gap-3 border-b p-4 ${
                isLight
                  ? "border-gray-200"
                  : "border-white/10"
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#6034D7] font-semibold text-white">
                {initials}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {accountName}
                </p>

                <p
                  className={`truncate text-xs ${
                    isLight
                      ? "text-gray-500"
                      : "text-gray-400"
                  }`}
                >
                  {accountEmail}
                </p>
              </div>
            </div>

            {/* PROFILE */}
            <button
              onClick={handleProfile}
              className={`flex w-full items-center gap-3 px-4 py-3 text-sm transition ${
                isLight
                  ? "text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                  : "text-gray-300 hover:bg-white/5 hover:text-purple-300"
              }`}
            >
              <span className="text-lg">♙</span>
              Profile
            </button>

            {/* SETTINGS */}
            <button
              onClick={handleSettings}
              className={`flex w-full items-center gap-3 px-4 py-3 text-sm transition ${
                isLight
                  ? "text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                  : "text-gray-300 hover:bg-white/5 hover:text-purple-300"
              }`}
            >
              <span className="text-lg">⚙</span>
              Settings
            </button>

            {/* LOGOUT */}
            <div
              className={`border-t ${
                isLight
                  ? "border-gray-200"
                  : "border-white/10"
              }`}
            >
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
              >
                <span className="text-lg">↪</span>
                Logout
              </button>
            </div>
          </div>
        )}

        {/* CLICKABLE ACCOUNT BUTTON */}
        <button
          type="button"
          onClick={() =>
            setAccountMenuOpen((prev) => !prev)
          }
          className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${
            isLight
              ? "hover:bg-purple-50"
              : "hover:bg-white/5"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#6034D7] font-semibold text-white">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {accountName}
            </p>

            <p
              className={`text-xs ${
                isLight
                  ? "text-gray-500"
                  : "text-gray-500"
              }`}
            >
              Nexora AI User
            </p>
          </div>

          <span
            className={`text-xs transition-transform ${
              accountMenuOpen ? "rotate-180" : ""
            } ${
              isLight
                ? "text-gray-500"
                : "text-gray-400"
            }`}
          >
            ▲
          </span>
        </button>
      </div>
    </aside>
  );
}
