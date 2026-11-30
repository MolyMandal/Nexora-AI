
export default function AssistantCard({
  assistant,
  isSelected,
  onClick,
  theme = "dark",
}) {
  const isLight = theme === "light";

  const accents = {
    purple: {
      icon: isLight
        ? "bg-purple-100 text-purple-600"
        : "bg-purple-500/15 text-purple-300 border-purple-400/20",
      glow: "bg-purple-500",
      border: "hover:border-purple-400/50",
      text: "text-purple-500",
      lightBorder: "hover:border-purple-300",
      gradient: "from-purple-500 to-violet-500",
    },
    blue: {
      icon: isLight
        ? "bg-blue-100 text-blue-600"
        : "bg-blue-500/15 text-blue-300 border-blue-400/20",
      glow: "bg-blue-500",
      border: "hover:border-blue-400/50",
      text: "text-blue-500",
      lightBorder: "hover:border-blue-300",
      gradient: "from-blue-500 to-indigo-500",
    },
    cyan: {
      icon: isLight
        ? "bg-cyan-100 text-cyan-600"
        : "bg-cyan-500/15 text-cyan-300 border-cyan-400/20",
      glow: "bg-cyan-500",
      border: "hover:border-cyan-400/50",
      text: "text-cyan-500",
      lightBorder: "hover:border-cyan-300",
      gradient: "from-cyan-500 to-teal-500",
    },
    pink: {
      icon: isLight
        ? "bg-pink-100 text-pink-600"
        : "bg-pink-500/15 text-pink-300 border-pink-400/20",
      glow: "bg-pink-500",
      border: "hover:border-pink-400/50",
      text: "text-pink-500",
      lightBorder: "hover:border-pink-300",
      gradient: "from-pink-500 to-rose-500",
    },
  };

  const accent = accents[assistant.color] || accents.purple;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex min-h-[230px] flex-col overflow-hidden rounded-[24px] border p-6 text-left transition-all duration-500 ease-out hover:-translate-y-2 ${
        isLight
          ? `border-gray-200 bg-white shadow-sm ${accent.lightBorder} hover:shadow-xl hover:shadow-purple-100/40`
          : `border-white/[0.08] bg-[#13132A]/90 ${accent.border} hover:shadow-2xl hover:shadow-purple-900/10`
      } ${
        isSelected
          ? isLight
            ? "border-purple-400 bg-purple-50"
            : "border-purple-400/60 bg-purple-500/[0.08]"
          : ""
      }`}
    >
      {/* BACKGROUND GLOW */}
      <div
        className={`pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full ${accent.glow} opacity-[0.04] blur-[90px] transition-all duration-500 group-hover:opacity-[0.15]`}
      />

      <div
        className={`pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full ${accent.glow} opacity-[0.03] blur-[80px] transition-all duration-500 group-hover:opacity-[0.10]`}
      />

      {/* TOP ACCENT LINE */}
      <div
        className={`absolute left-6 right-6 top-0 h-[2px] bg-gradient-to-r ${accent.gradient} opacity-30 transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* HEADER */}
      <div className="relative z-10 flex w-full items-center justify-between">
        {/* ICON ORB */}
        <div
          className={`relative flex h-[58px] w-[58px] items-center justify-center rounded-2xl border text-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 ${
            accent.icon
          }`}
        >
          <div
            className={`absolute inset-0 rounded-2xl ${accent.glow} opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-20`}
          />

          <span className="relative z-10">
            {assistant.icon}
          </span>
        </div>

        {/* ARROW */}
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 group-hover:translate-x-1 group-hover:border-transparent group-hover:bg-gradient-to-r ${
            accent.gradient
          } ${
            isLight
              ? "border-gray-200 bg-gray-50 text-gray-500"
              : "border-white/10 bg-white/[0.03] text-gray-400"
          }`}
        >
          <span className="text-lg transition-transform duration-300 group-hover:translate-x-0.5">
            ↗
          </span>
        </div>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 mt-7 w-full">
        <h3
          className={`text-[17px] font-semibold tracking-tight transition-colors duration-300 ${
            isLight
              ? "text-[#241B35]"
              : "text-white group-hover:text-white"
          }`}
        >
          {assistant.name}
        </h3>

        <p
          className={`mt-2 text-[13px] leading-6 ${
            isLight
              ? "text-[#8B8498]"
              : "text-gray-400/90"
          }`}
        >
          {assistant.description}
        </p>
      </div>

      {/* BOTTOM CTA */}
      <div
        className={`relative z-10 mt-auto flex w-full items-center justify-between pt-6 ${
          isLight
            ? "text-gray-400"
            : "text-gray-500"
        }`}
      >
        <span
          className={`text-[11px] font-medium tracking-wide transition-colors duration-300 ${
            isLight
              ? "group-hover:text-purple-600"
              : `group-hover:${accent.text}`
          }`}
        >
          Explore assistant
        </span>

        <div
          className={`h-1 w-1 rounded-full ${accent.glow} opacity-50 transition-all duration-300 group-hover:scale-150 group-hover:opacity-100`}
        />
      </div>

      {/* BOTTOM GLOW */}
      <div
        className={`pointer-events-none absolute -bottom-10 right-10 h-20 w-32 rounded-full ${accent.glow} opacity-0 blur-3xl transition-all duration-500 group-hover:opacity-20`}
      />
    </button>
  );
}
