
"use client";

export default function ChatComposer({
  message,
  setMessage,
  onSubmit,
  selectedAssistant,
  isLoading = false,
  theme = "dark",
}) {
  const isLight = theme === "light";

  return (
    <form
      id="chat-composer"
      onSubmit={onSubmit}
      className={`sticky bottom-4 z-20 mx-auto mt-10 flex w-full max-w-5xl items-center gap-3 rounded-2xl border p-3 backdrop-blur-xl transition-colors duration-300 ${
        isLight
          ? "border-[#E5D9F5] bg-white/95 shadow-xl shadow-purple-200/40"
          : "border-purple-400/40 bg-[#171633]/95 shadow-2xl shadow-purple-900/20"
      }`}
    >
      {/* NEXORA ICON */}
      <div
        className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl sm:flex ${
          isLight
            ? "bg-purple-100 text-purple-600"
            : "bg-purple-500/20 text-purple-300"
        }`}
      >
        ✦
      </div>

      {/* MESSAGE INPUT */}
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={
          selectedAssistant
            ? `Ask ${selectedAssistant.name} anything...`
            : "Ask Nexora AI anything..."
        }
        disabled={isLoading}
        className={`min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none transition-colors disabled:opacity-50 ${
          isLight
            ? "text-[#241B35] placeholder:text-[#A49CAF]"
            : "text-white placeholder:text-gray-500"
        }`}
      />

      {/* ATTACHMENT BUTTON */}
      <button
        type="button"
        aria-label="Attachment"
        disabled={isLoading}
        className={`hidden text-xl transition-colors disabled:opacity-50 sm:block ${
          isLight
            ? "text-[#8B8498] hover:text-purple-600"
            : "text-gray-400 hover:text-purple-300"
        }`}
      >
        ♧
      </button>

      {/* MICROPHONE BUTTON */}
      <button
        type="button"
        aria-label="Microphone"
        disabled={isLoading}
        className={`hidden text-xl transition-colors disabled:opacity-50 sm:block ${
          isLight
            ? "text-[#8B8498] hover:text-purple-600"
            : "text-gray-400 hover:text-purple-300"
        }`}
      >
        ♩
      </button>

      {/* SEND BUTTON */}
      <button
        type="submit"
        aria-label="Send message"
        disabled={!message.trim() || isLoading}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#956BFF] to-[#6438DB] text-xl font-bold text-white shadow-lg shadow-purple-900/20 transition hover:scale-105 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "…" : "→"}
      </button>
    </form>
  );
}
