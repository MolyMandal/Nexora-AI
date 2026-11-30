
"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="relative z-20 w-full border-b border-white/10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        {/* BRAND */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="text-4xl text-[#A78BFA]">✦</span>
          <span className="text-xl font-bold tracking-wide">
            Nexora AI
          </span>
        </Link>

        {/* NAVIGATION LINKS */}
        <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
          <a href="#features" className="transition hover:text-[#B69CFF]">
            Features
          </a>

          <a href="#mindspace" className="transition hover:text-[#B69CFF]">
            Explore
          </a>

          <a href="#about" className="transition hover:text-[#B69CFF]">
            About
          </a>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-lg border border-white/20 px-4 py-2 text-sm transition hover:border-purple-400 sm:block"
          >
            Log In
          </Link>

          {/* PROFILE BUTTON */}
          <Link
            href="/profile"
            className="rounded-lg bg-gradient-to-r from-[#8157F5] to-[#6034D7] px-5 py-2.5 text-sm font-semibold shadow-lg shadow-purple-900/40 transition hover:scale-105"
          >
            Profile
          </Link>
        </div>
      </div>
    </nav>
  );
}
