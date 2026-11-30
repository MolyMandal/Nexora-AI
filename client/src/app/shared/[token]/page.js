
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSharedConversation } from "@/services/api";

function SharedConversationContent() {
  const { token } = useParams();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchSharedConversation = async () => {
      try {
        const data = await getSharedConversation(token);

        if (cancelled) return;

        setConversation(data.conversation || null);
        setMessages(data.messages || []);
      } catch (err) {
        if (cancelled) return;

        setError(
          err.message ||
            "This shared conversation is unavailable or has been revoked."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (token) {
      fetchSharedConversation();
    }

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d19] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-400">
            Loading shared conversation...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#080d19] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center bg-white/[0.03] border border-white/10 rounded-3xl p-8">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v4m0 4h.01M10.29 3.86 1.82 18.5A2 2 0 0 0 3.55 21h16.9a2 2 0 0 0 1.73-2.5L13.71 3.86a2 2 0 0 0-3.42 0Z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-semibold mb-3">
            Conversation unavailable
          </h1>

          <p className="text-gray-400 text-sm leading-6">
            {error}
          </p>

          <p className="text-gray-500 text-xs mt-6">
            The sharing link may have expired or been revoked by its owner.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d19] text-white">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-200px] left-[20%] w-[500px] h-[500px] bg-blue-600/[0.06] rounded-full blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[10%] w-[400px] h-[400px] bg-cyan-500/[0.04] rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/[0.08] bg-[#080d19]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364-6.364-2.121 2.121M7.757 16.243l-2.121 2.121m12.728 0-2.121-2.121M7.757 7.757 5.636 5.636M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
            </div>

            <div>
              <h1 className="font-semibold text-lg tracking-tight">
                Nexora AI
              </h1>
              <p className="text-[11px] text-gray-500">
                Intelligent conversations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-full border border-blue-500/20 bg-blue-500/[0.08]">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-xs text-blue-300 font-medium">
              Shared conversation
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Conversation information */}
        <div className="mb-10 pb-8 border-b border-white/[0.08]">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
            <span>Shared chat</span>
            <span>•</span>
            <span>Read-only</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white break-words">
            {conversation?.title || "Shared Conversation"}
          </h2>

          <p className="text-sm text-gray-400 mt-3 leading-6">
            This conversation was shared from Nexora AI. You can read
            the messages below.
          </p>
        </div>

        {/* Messages */}
        {messages.length === 0 ? (
          <div className="text-center py-16 border border-white/[0.08] rounded-2xl bg-white/[0.02]">
            <p className="text-gray-400 text-sm">
              No messages in this conversation.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {messages.map((message, index) => {
              const isUser = message.sender === "user";

              return (
                <div
                  key={message._id || index}
                  className={`flex gap-4 ${
                    isUser ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold ${
                      isUser
                        ? "bg-white/[0.08] border border-white/10 text-gray-300"
                        : "bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-md shadow-blue-500/10"
                    }`}
                  >
                    {isUser ? "You" : "AI"}
                  </div>

                  {/* Message */}
                  <div
                    className={`min-w-0 max-w-[85%] sm:max-w-[80%] ${
                      isUser ? "text-right" : "text-left"
                    }`}
                  >
                    <div
                      className={`text-xs font-medium mb-2 ${
                        isUser ? "text-gray-400" : "text-blue-300"
                      }`}
                    >
                      {isUser ? "You" : "Nexora AI"}
                    </div>

                    <div
                      className={`rounded-2xl px-5 py-4 border text-sm leading-7 whitespace-pre-wrap break-words ${
                        isUser
                          ? "bg-blue-500/[0.10] border-blue-500/[0.15] text-gray-200"
                          : "bg-white/[0.035] border-white/[0.07] text-gray-200"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-white/[0.08]">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500/80 to-cyan-400/80 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">
                  N
                </span>
              </div>
              <span className="text-sm font-medium text-gray-400">
                Nexora AI
              </span>
            </div>

            <p className="text-xs text-gray-600">
              Shared conversation · Powered by Nexora AI
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default function SharedConversationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080d19] flex items-center justify-center text-gray-400">
          Loading shared conversation...
        </div>
      }
    >
      <SharedConversationContent />
    </Suspense>
  );
}
