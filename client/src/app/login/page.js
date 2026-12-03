
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function NexoraOrb() {
  return (
    <div className="relative flex h-72 w-72 items-center justify-center">
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Outer orbit */}
      <div className="absolute h-64 w-64 rounded-full border border-purple-500/20" />

      {/* Orb */}
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-purple-400/30 bg-gradient-to-br from-blue-500/50 via-purple-600/40 to-indigo-900/70 shadow-[0_0_70px_rgba(129,87,245,0.35)] backdrop-blur-xl">
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-500/20" />

        <span className="relative text-6xl text-[#C4B5FD] drop-shadow-[0_0_20px_rgba(182,156,255,0.8)]">
          ✦
        </span>
      </div>

      {/* Orbit ring */}
      <div className="absolute h-24 w-80 rotate-[-25deg] rounded-full border-2 border-transparent border-t-cyan-400 border-b-purple-400 shadow-[0_0_15px_rgba(66,133,255,0.3)]" />

      {/* Small glow */}
      <div className="absolute bottom-10 right-10 h-8 w-8 rounded-full bg-purple-400/40 blur-xl" />
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "https://nexora-ai-backend-dpum.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed. Please try again."
        );
      }

      localStorage.setItem("nexora_token", data.token);
      localStorage.setItem("nexora_user", JSON.stringify(data.user));

      router.push("/?welcome=true");
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080817] text-[#F8F7FF]">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-purple-700/10 blur-[150px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-blue-700/10 blur-[150px]" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-12 px-6 py-10 lg:grid-cols-2 lg:gap-20">

        {/* LEFT SIDE */}
        <section className="flex flex-col items-center justify-center text-center">

          {/* Brand */}
          <Link
            href="/"
            className="mb-8 flex items-center gap-2 text-3xl font-bold tracking-wide"
          >
            <span className="text-4xl text-[#A78BFA]">✦</span>
            <span>
              Nexora <span className="gradient-text">AI</span>
            </span>
          </Link>

          {/* Orb */}
          <NexoraOrb />

          {/* Left content */}
          <div className="mt-5 max-w-md">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Your intelligent workspace
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400 sm:text-base">
              Create, explore and discover new possibilities
              with Nexora AI.
            </p>
          </div>

        </section>

        {/* RIGHT SIDE */}
        <section className="flex w-full items-center justify-center">

          <div className="w-full max-w-md rounded-[28px] border border-purple-500/20 bg-gradient-to-br from-[#131329]/95 to-[#171127]/95 p-7 shadow-[0_0_60px_rgba(91,45,180,0.12)] backdrop-blur-2xl sm:p-9">

            {/* Header */}
            <div className="mb-8 text-center">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-[#C8B2FF]">
                <span>✦</span>
                Welcome Back
              </div>

              <h1 className="text-3xl font-bold tracking-tight">
                Sign in to{" "}
                <span className="gradient-text">Nexora AI</span>
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Continue your journey with your intelligent workspace.
              </p>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>

                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
                  <span className="text-gray-400">✉</span>
                  Email Address
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    ✉
                  </span>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/10 bg-[#0D0D20]/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-purple-400/70 focus:bg-[#15152D] focus:ring-2 focus:ring-purple-500/20"
                  />

                </div>

              </div>

              {/* Password */}
              <div>

                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
                  <span className="text-gray-400">♙</span>
                  Password
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    ♙
                  </span>

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-white/10 bg-[#0D0D20]/80 py-3.5 pl-11 pr-20 text-sm text-white outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-purple-400/70 focus:bg-[#15152D] focus:ring-2 focus:ring-purple-500/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 rounded-md px-3 py-2 text-sm font-bold text-purple-600 transition hover:text-purple-900 focus:outline-none"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

              </div>

              {/* Forgot password */}
              <div className="flex justify-end">

                <Link
                  href="/forgot-password"
                  className="text-xs text-purple-300 transition hover:text-white"
                >
                  Forgot password?
                </Link>

              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              {/* Sign in */}
              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#8157F5] to-[#6034D7] py-4 font-semibold text-white shadow-lg shadow-purple-900/30 transition duration-300 hover:scale-[1.01] hover:shadow-purple-700/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="relative z-10">
                  {isLoading ? "Signing In..." : "✦ Sign In"}
                </span>

                <div className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition duration-700 group-hover:translate-x-[100%]" />
              </button>

            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">

              <div className="h-px flex-1 bg-white/10" />

              <span className="text-[10px] font-medium tracking-[0.2em] text-gray-500">
                NEW TO NEXORA?
              </span>

              <div className="h-px flex-1 bg-white/10" />

            </div>

            {/* Register link */}
            <p className="text-center text-sm text-gray-400">

              Don't have an account?{" "}

              <Link
                href="/register"
                className="font-semibold text-[#B69CFF] transition hover:text-white"
              >
                Create Account
              </Link>

            </p>

          </div>

        </section>

      </div>

      {/* Footer */}
      <footer className="absolute bottom-5 left-0 right-0 text-center">

        <p className="text-xs text-gray-500">
          © 2026 Nexora AI. Your Intelligent Workspace.
        </p>

        <Link
          href="/"
          className="mt-3 inline-block text-xs text-gray-500 transition hover:text-purple-300"
        >
          ← Back to Home
        </Link>

      </footer>

    </main>
  );
}
