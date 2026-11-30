"use client";

import { useState } from "react";
import { rateMessage } from "../services/api";

export default function MessageList({
  messages = [],
  isLoading = false,
  theme = "dark",
  onRetry,
  onBranch,
  onEditMessage,
}) {
  const isLight = theme === "light";

  const [ratings, setRatings] = useState({});
  const [ratingLoading, setRatingLoading] = useState({});
  const [copiedMessage, setCopiedMessage] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [speakingMessage, setSpeakingMessage] = useState(null);

  const aiBubbleClass = isLight
    ? "border border-[#E8E2F0] bg-white text-[#241B35] shadow-sm"
    : "border border-purple-400/20 bg-[#171633] text-gray-100";

  const aiAvatarClass = isLight
    ? "border border-purple-200 bg-purple-100 text-purple-600"
    : "border border-purple-400/30 bg-purple-500/20 text-purple-300";

  const userBubbleClass = isLight
    ? "bg-purple-600 text-white"
    : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white";

  const actionButtonClass = isLight
    ? "rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-purple-600"
    : "rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-purple-300";

  const menuClass = isLight
    ? "border border-gray-200 bg-white text-gray-700 shadow-xl"
    : "border border-white/10 bg-[#1B1B35] text-gray-200 shadow-xl";

  const getMessageText = (message) =>
    message.content || message.message || "";

  const getMessageDate = (message) => {
    const dateValue =
      message.createdAt ||
      message.timestamp ||
      message.updatedAt;

    if (!dateValue) return null;

    const date = new Date(dateValue);

    return Number.isNaN(date.getTime()) ? null : date;
  };

  const handleCopy = async (message, messageId) => {
    try {
      await navigator.clipboard.writeText(getMessageText(message));

      setCopiedMessage(messageId);

      setTimeout(() => {
        setCopiedMessage(null);
      }, 2000);
    } catch (error) {
      console.error("Copy error:", error);
      alert("Unable to copy message.");
    }
  };

  const handleRating = async (messageId, rating) => {
    if (!messageId || ratingLoading[messageId]) return;

    setRatingLoading((prev) => ({
      ...prev,
      [messageId]: true,
    }));

    try {
      await rateMessage(messageId, rating);

      setRatings((prev) => ({
        ...prev,
        [messageId]: rating,
      }));
    } catch (error) {
      console.error("Rating error:", error);
      alert(error.message || "Unable to submit feedback.");
    } finally {
      setRatingLoading((prev) => ({
        ...prev,
        [messageId]: false,
      }));
    }
  };

  const handleReadAloud = (message, messageId) => {
    if (!("speechSynthesis" in window)) {
      alert("Read aloud is not supported in this browser.");
      return;
    }

    if (speakingMessage === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessage(null);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      getMessageText(message)
    );

    utterance.onstart = () => {
      setSpeakingMessage(messageId);
    };

    utterance.onend = () => {
      setSpeakingMessage(null);
    };

    utterance.onerror = () => {
      setSpeakingMessage(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleShare = async (message) => {
    const text = getMessageText(message);

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Nexora AI message",
          text,
        });
      } else {
        await navigator.clipboard.writeText(text);
        alert("Response copied. You can now share it.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
      }
    }
  };

  const handleRetry = (message, index) => {
    setOpenMenu(null);

    if (onRetry) {
      onRetry(message, index);
    } else {
      alert("Retry functionality will be connected next.");
    }
  };

  const handleBranch = (message, index) => {
    setOpenMenu(null);

    if (onBranch) {
      onBranch(message, index);
    } else {
      alert("Branch to new chat functionality will be connected next.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* EMPTY STATE */}
      {messages.length === 0 && !isLoading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
          <div
            className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${
              isLight
                ? "bg-purple-100 text-purple-600"
                : "bg-purple-500/15 text-purple-300"
            }`}
          >
            <span className="text-3xl">✦</span>
          </div>

          <h3
            className={`text-lg font-semibold ${
              isLight ? "text-[#241B35]" : "text-white"
            }`}
          >
            Start a conversation
          </h3>

          <p
            className={`mt-2 max-w-sm text-sm ${
              isLight ? "text-[#8B8498]" : "text-gray-400"
            }`}
          >
            Ask Nexora AI anything. I'm here to help you explore ideas,
            solve problems and get things done.
          </p>
        </div>
      )}

      {/* MESSAGES */}
      {messages.map((message, index) => {
        const isUser = message.sender === "user";

        const messageId =
          message._id || message.id || message.messageId || index;

        const savedRating =
          ratings[messageId] ??
          message.feedback?.rating ??
          null;

        const messageDate = getMessageDate(message);

        return (
          <div
            key={messageId}
            className={`flex w-full ${
              isUser ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex max-w-[85%] gap-3 ${
                isUser ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* AVATAR */}
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                  isUser
                    ? "bg-purple-600 text-white"
                    : aiAvatarClass
                }`}
              >
                {isUser ? "U" : "✦"}
              </div>

              {/* MESSAGE */}
              <div
                className={`flex min-w-0 flex-col ${
                  isUser ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap break-words ${
                    isUser ? userBubbleClass : aiBubbleClass
                  }`}
                >
                  {getMessageText(message)}
                </div>

                {/* AI MESSAGE ACTIONS */}
                {!isUser && (
                  <div className="relative mt-2">
                    <div
                      className={`flex flex-wrap items-center gap-1 ${
                        isLight ? "text-gray-500" : "text-gray-400"
                      }`}
                    >
                      {/* COPY */}
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(message, messageId)
                        }
                        title="Copy response"
                        className={actionButtonClass}
                      >
                        {copiedMessage === messageId ? (
                          <span className="text-xs text-green-500">
                            Copied!
                          </span>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="8"
                              y="8"
                              width="12"
                              height="12"
                              rx="2"
                            />
                            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                          </svg>
                        )}
                      </button>

                      {/* HELPFUL */}
                      {messageId !== index && (
                        <button
                          type="button"
                          onClick={() =>
                            handleRating(messageId, "like")
                          }
                          disabled={ratingLoading[messageId]}
                          title="Helpful"
                          className={`${actionButtonClass} ${
                            savedRating === "like"
                              ? "text-purple-500"
                              : ""
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M7 10v12" />
                            <path d="M15 5.88 14 10h6.83a2 2 0 0 1 1.96 2.44l-2.2 9a2 2 0 0 1-1.96 1.56H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h3.27L11 4.12A2 2 0 0 1 15 5.88Z" />
                          </svg>
                        </button>
                      )}

                      {/* NOT HELPFUL */}
                      {messageId !== index && (
                        <button
                          type="button"
                          onClick={() =>
                            handleRating(messageId, "dislike")
                          }
                          disabled={ratingLoading[messageId]}
                          title="Not helpful"
                          className={`${actionButtonClass} ${
                            savedRating === "dislike"
                              ? "text-red-500"
                              : ""
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17 14V2" />
                            <path d="M9 18.12 10 14H3.17a2 2 0 0 1-1.96-2.44l2.2-9A2 2 0 0 1 5.37 1H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3.27L13 19.88A2 2 0 0 1 9 18.12Z" />
                          </svg>
                        </button>
                      )}

                      {/* READ ALOUD */}
                      <button
                        type="button"
                        onClick={() =>
                          handleReadAloud(message, messageId)
                        }
                        title={
                          speakingMessage === messageId
                            ? "Stop reading"
                            : "Read aloud"
                        }
                        className={`${actionButtonClass} ${
                          speakingMessage === messageId
                            ? "text-purple-500"
                            : ""
                        }`}
                      >
                        {speakingMessage === messageId ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="6" y="5" width="12" height="14" rx="2" />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M11 5 6 9H2v6h4l5 4z" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                          </svg>
                        )}
                      </button>

                      {/* SHARE */}
                      <button
                        type="button"
                        onClick={() => handleShare(message)}
                        title="Share response"
                        className={actionButtonClass}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <path d="m8.59 13.51 6.83 3.98" />
                          <path d="m15.41 6.51-6.82 3.98" />
                        </svg>
                      </button>

                      {/* MORE */}
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenu(
                            openMenu === messageId
                              ? null
                              : messageId
                          )
                        }
                        title="More actions"
                        className={actionButtonClass}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <circle cx="5" cy="12" r="2" />
                          <circle cx="12" cy="12" r="2" />
                          <circle cx="19" cy="12" r="2" />
                        </svg>
                      </button>
                    </div>

                    {/* MORE MENU */}
                    {openMenu === messageId && (
                      <div
                        className={`absolute left-0 top-full z-50 mt-2 w-64 rounded-xl p-2 ${menuClass}`}
                      >
                        {/* DATE */}
                        {messageDate && (
                          <div
                            className={`px-3 py-2 text-xs ${
                              isLight
                                ? "text-gray-500"
                                : "text-gray-400"
                            }`}
                          >
                            <div>
                              {messageDate.toLocaleDateString()}
                            </div>
                            <div>
                              {messageDate.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>
                        )}

                        {messageDate && (
                          <div
                            className={`my-1 border-t ${
                              isLight
                                ? "border-gray-200"
                                : "border-white/10"
                            }`}
                          />
                        )}

                        {/* RETRY */}
                        <button
                          type="button"
                          onClick={() =>
                            handleRetry(message, index)
                          }
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                            isLight
                              ? "hover:bg-purple-50"
                              : "hover:bg-white/5"
                          }`}
                        >
                          <span>↻</span>
                          Retry response
                        </button>

                        {/* BRANCH */}
                        <button
                          type="button"
                          onClick={() =>
                            handleBranch(message, index)
                          }
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                            isLight
                              ? "hover:bg-purple-50"
                              : "hover:bg-white/5"
                          }`}
                        >
                          <span>⑂</span>
                          Branch to new chat
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* USER MESSAGE ACTIONS */}
                {isUser && (
                  <div
                    className={`mt-2 flex items-center gap-1 ${
                      isLight ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {/* COPY */}
                    <button
                      type="button"
                      onClick={() => handleCopy(message, messageId)}
                      title="Copy message"
                      className={actionButtonClass}
                    >
                      {copiedMessage === messageId ? (
                        <span className="text-xs text-green-500">Copied!</span>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="8" y="8" width="12" height="12" rx="2" />
                          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                        </svg>
                      )}
                    </button>

                    {/* SHARE */}
                    <button
                      type="button"
                      onClick={() => handleShare(message)}
                      title="Share message"
                      className={actionButtonClass}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <path d="m8.59 13.51 6.83 3.98" />
                        <path d="m15.41 6.51-6.82 3.98" />
                      </svg>
                    </button>

                    {/* EDIT */}
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onEditMessage?.(getMessageText(message), message, index);
                      }}
                      title="Edit message"
                      className={actionButtonClass}
                      disabled={!onEditMessage}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>
                  </div>
                )}

                {/* USER MESSAGE DATE */}
                {isUser && messageDate && (
                  <span
                    className={`mt-1 text-xs ${
                      isLight ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {messageDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* LOADING INDICATOR */}
      {isLoading && (
        <div className="flex justify-start">
          <div className="flex items-center gap-3">
            <div className={aiAvatarClass}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl">
                ✦
              </div>
            </div>

            <div
              className={`rounded-2xl border px-5 py-4 ${
                isLight
                  ? "border-[#E8E2F0] bg-white"
                  : "border-purple-400/20 bg-[#171633]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className={`h-2 w-2 animate-bounce rounded-full ${
                      isLight
                        ? "bg-purple-500"
                        : "bg-purple-400"
                    }`}
                    style={{
                      animationDelay: `${dot * 150}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}