
const features = [
  {
    icon: "▣",
    title: "Smart Chat",
    description: "Get instant, accurate answers",
  },
  {
    icon: "✎",
    title: "Content Creation",
    description: "Write, summarize and more",
  },
  {
    icon: "⌘",
    title: "Coding Help",
    description: "Generate, debug and explain code",
  },
  {
    icon: "⚙",
    title: "Personalized",
    description: "Learns and adapts to you",
  },
];

export default function FeatureSection() {
  return (
    <div
      id="features"
      className="relative z-10 mx-auto grid max-w-7xl grid-cols-2 gap-8 border-t border-white/10 py-10 md:grid-cols-4"
    >
      {features.map((feature) => (
        <div
          key={feature.title}
          className="flex flex-col items-center text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/15 text-2xl text-[#B69CFF] shadow-lg shadow-purple-900/20">
            {feature.icon}
          </div>

          <h3 className="text-sm font-semibold">
            {feature.title}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            {feature.description}
          </p>
        </div>
      ))}
    </div>
  );
}
