
"use client";

// HERO ARTWORK
function EnergyArtwork() {
  return (
    <div className="relative mx-auto flex w-full max-w-[570px] items-center justify-center">
      <div className="absolute h-[75%] w-[75%] rounded-full bg-purple-600/30 blur-[90px]" />

      <svg
        viewBox="0 0 600 500"
        className="relative z-10 block h-auto w-full overflow-visible drop-shadow-[0_0_25px_rgba(129,87,245,0.35)]"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Abstract flowing blue and violet neon energy sculpture"
      >
        <defs>
          <linearGradient id="blueRibbon" x1="80" y1="80" x2="490" y2="400">
            <stop stopColor="#00C8FF" />
            <stop offset=".35" stopColor="#4285FF" />
            <stop offset=".7" stopColor="#8757FF" />
            <stop offset="1" stopColor="#E65BFF" />
          </linearGradient>

          <linearGradient id="purpleRibbon" x1="480" y1="60" x2="100" y2="430">
            <stop stopColor="#F45CFF" />
            <stop offset=".45" stopColor="#A044FF" />
            <stop offset="1" stopColor="#398DFF" />
          </linearGradient>

          <linearGradient id="cyanRibbon" x1="100" y1="400" x2="480" y2="100">
            <stop stopColor="#B94AFF" />
            <stop offset=".45" stopColor="#35D9FF" />
            <stop offset="1" stopColor="#665CFF" />
          </linearGradient>

          <linearGradient id="pinkRibbon" x1="100" y1="100" x2="500" y2="400">
            <stop stopColor="#6C7BFF" />
            <stop offset=".5" stopColor="#FF64F5" />
            <stop offset="1" stopColor="#8B45FF" />
          </linearGradient>

          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        <ellipse
          cx="300"
          cy="260"
          rx="195"
          ry="180"
          fill="#6428FF"
          opacity=".3"
          filter="url(#softGlow)"
        />

        <g className="energy-orbits" filter="url(#neonGlow)">
          <ellipse
            cx="300"
            cy="250"
            rx="230"
            ry="100"
            stroke="#A94AFF"
            strokeWidth="2"
            opacity=".8"
            transform="rotate(-18 300 250)"
            fill="none"
          />

          <ellipse
            cx="300"
            cy="250"
            rx="220"
            ry="85"
            stroke="#3CBFFF"
            strokeWidth="2"
            opacity=".8"
            transform="rotate(30 300 250)"
            fill="none"
          />
        </g>

        <g filter="url(#neonGlow)">
          <path
            d="M100 290 C135 170 170 55 275 70 C355 80 365 185 430 195 C490 210 490 300 415 350 C345 395 275 365 235 300 C200 245 155 245 100 290Z"
            fill="url(#blueRibbon)"
            fillOpacity=".65"
            stroke="#6BCBFF"
            strokeWidth="3"
          />

          <path
            d="M100 290 C170 250 205 125 270 100 C330 80 355 190 420 210"
            stroke="#83E5FF"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        <g filter="url(#neonGlow)">
          <path
            d="M115 325 C190 400 225 420 295 360 C370 295 390 170 470 145 C535 125 535 215 475 265 C410 320 365 395 285 390 C215 385 165 345 115 325Z"
            fill="url(#purpleRibbon)"
            fillOpacity=".7"
            stroke="#E27AFF"
            strokeWidth="3"
          />

          <path
            d="M115 325 C215 375 285 340 350 260 C415 180 460 150 515 165"
            stroke="#FF91FF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        <g filter="url(#neonGlow)">
          <path
            d="M120 180 C195 125 235 160 300 225 C365 290 420 345 490 315 C430 405 350 425 295 355 C240 285 180 235 120 180Z"
            fill="url(#cyanRibbon)"
            fillOpacity=".65"
            stroke="#65E7FF"
            strokeWidth="3"
          />
        </g>

        <g filter="url(#neonGlow)">
          <path
            d="M145 350 C190 270 260 240 320 185 C380 130 435 105 470 140 C510 185 430 240 385 275 C320 325 270 390 210 390 C180 390 155 375 145 350Z"
            fill="url(#pinkRibbon)"
            fillOpacity=".55"
            stroke="#F19BFF"
            strokeWidth="2.5"
          />
        </g>

        <g opacity=".9" fill="none">
          <path
            d="M130 260 C190 220 225 205 280 215 C340 225 390 280 455 285"
            stroke="#D8F7FF"
            strokeWidth="2"
          />

          <path
            d="M180 115 C260 70 330 105 380 155"
            stroke="#A4E8FF"
            strokeWidth="1.5"
          />

          <path
            d="M170 355 C235 400 320 380 390 320"
            stroke="#E5A1FF"
            strokeWidth="2"
          />
        </g>

        {[
          [70, 130],
          [510, 100],
          [535, 335],
          [90, 390],
          [300, 45],
          [470, 420],
          [170, 70],
        ].map(([x, y], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={index % 2 === 0 ? 4 : 3}
            fill="#B9CFFF"
            className="energy-sparkle"
          />
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-[5%] left-[20%] h-[10%] w-[60%] rounded-full bg-gradient-to-r from-transparent via-blue-500/50 to-transparent blur-2xl" />
    </div>
  );
}

export default function Hero({ onGetStarted }) {
  return (
    <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 py-12 md:min-h-[520px] md:grid-cols-2 lg:gap-12 lg:py-16">
      {/* LEFT CONTENT */}
      <div className="animate-fade-in">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-xs text-[#D4C3FF]">
          <span className="text-purple-300">✦</span>
          Your Intelligent AI Companion
        </div>

        <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Chat. Create. Solve.
          <br />
          With{" "}
          <span className="gradient-text">Nexora AI</span>
        </h1>

        <p className="mt-6 max-w-lg text-base leading-7 text-gray-400">
          A powerful, modern AI assistant for writing, coding,
          learning and everyday productivity.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <button
            onClick={onGetStarted}
            className="rounded-xl bg-gradient-to-r from-[#956BFF] to-[#6438DB] px-6 py-3 text-sm font-semibold shadow-lg shadow-purple-900/40 transition hover:-translate-y-1"
          >
            Get Started Free →
          </button>

          <a
            href="#features"
            className="rounded-xl border border-white/30 px-6 py-3 text-sm transition hover:border-purple-400 hover:bg-white/5"
          >
            View Features
          </a>
        </div>
      </div>

      {/* NEON ENERGY ARTWORK */}
      <div className="relative z-10 flex min-h-[320px] w-full items-center justify-center md:min-h-[440px]">
        <EnergyArtwork />
      </div>
    </div>
  );
}
