"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function SpaceOrb() {
  return (
    <div className="relative flex h-[280px] w-[280px] items-center justify-center">
      <div className="absolute inset-0 rounded-full bg-purple-600/20 blur-[70px]" />

      <div className="relative h-40 w-40 rounded-full border border-purple-400/30 bg-gradient-to-br from-[#4169E1] via-[#402080] to-[#100820] shadow-[0_0_60px_rgba(129,87,245,0.35)]">
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-[#8BA5FF]/20 to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center text-5xl text-[#D8C5FF] drop-shadow-[0_0_20px_rgba(182,156,255,0.8)]">
          ✦
        </div>
      </div>

      <div className="absolute h-20 w-[310px] rotate-[-20deg] rounded-[50%] border-2 border-transparent border-l-cyan-400 border-r-purple-400 shadow-[0_0_15px_rgba(66,133,255,0.2)]" />

      <div className="absolute h-[230px] w-[230px] rounded-full border border-purple-400/20" />
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const validateName = (name) => {
    const trimmedName = name.trim();

    // Allow letters, spaces, hyphens and apostrophes.
    // Reject numbers and other symbols.
    const namePattern =
      /^[\p{L}]+(?:[\s'-][\p{L}]+)*$/u;

    if (!namePattern.test(trimmedName)) {
      return "Please enter a valid name using letters only.";
    }

    const nameParts = trimmedName.split(/\s+/);

    // Reject single-letter initials and very short name parts.
    if (nameParts.some((part) => part.length < 2)) {
      return "Each part of your name must contain at least 2 letters.";
    }

    // Reject names consisting entirely of uppercase letters,
    // such as ABC, AB or JOHN DOE.
    if (trimmedName === trimmedName.toUpperCase()) {
      return "Please enter your name using normal capitalization, not all uppercase.";
    }

    // Reject suspiciously short names.
    if (trimmedName.length < 3) {
      return "Please enter a valid full name.";
    }

    return "";
  };

  const validateEmail = (email) => {
    const trimmedEmail = email.trim();

    const emailPattern =
      /^[a-zA-Z0-9](?:[a-zA-Z0-9._+-]*[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

    if (!emailPattern.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }

    if (trimmedEmail.includes("..")) {
      return "Email address cannot contain consecutive dots.";
    }

    return "";
  };

  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      return "Use uppercase, lowercase, a number and a special character in your password.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { name, email, password, confirmPassword } = formData;

    // Check empty fields
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    // Validate name
    const nameError = validateName(name);

    if (nameError) {
      setError(nameError);
      return;
    }

    // Validate email
    const emailError = validateEmail(email);

    if (emailError) {
      setError(emailError);
      return;
    }

    // Validate password
    const passwordError = validatePassword(password);

    if (passwordError) {
      setError(passwordError);
      return;
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "https://nexora-ai-backend-dpum.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      if (!data.token || !data.user) {
        throw new Error(
          "Account created, but the login session was not returned. Please sign in."
        );
      }

      localStorage.setItem("nexora_token", data.token);
      localStorage.setItem(
        "nexora_user",
        JSON.stringify(data.user)
      );

      router.push("/?welcome=true");
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0D0D20]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-300 placeholder:text-gray-500 hover:border-purple-400/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080817] px-5 py-8 text-[#F8F7FF]">

      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[450px] w-[450px] rounded-full bg-purple-700/20 blur-[140px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 h-[450px] w-[450px] rounded-full bg-blue-700/20 blur-[140px]" />

      {/* Background waves */}
      <div className="pointer-events-none absolute bottom-[-150px] left-[-10%] h-[300px] w-[80%] rotate-[-8deg] rounded-[50%] border-t border-purple-500/20 bg-gradient-to-t from-purple-900/20 to-transparent" />

      <div className="pointer-events-none absolute bottom-[-170px] right-[-10%] h-[300px] w-[70%] rotate-[8deg] rounded-[50%] border-t border-blue-500/20 bg-gradient-to-t from-blue-900/20 to-transparent" />

      {/* Main layout */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2">

        {/* Left artwork */}
        <div className="hidden flex-col items-center justify-center lg:flex">
          <SpaceOrb />

          <div className="mt-2 max-w-sm text-center">
            <h2 className="text-2xl font-bold">
              Your intelligent workspace
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-400">
              Create, explore and discover new possibilities
              with Nexora AI.
            </p>
          </div>
        </div>

        {/* Register section */}
        <div className="mx-auto w-full max-w-[480px] animate-fade-in">

          {/* Brand */}
          <Link
            href="/"
            className="mb-6 flex items-center justify-center gap-2"
          >
            <span className="text-4xl text-[#A78BFA] drop-shadow-[0_0_15px_rgba(167,139,250,0.5)]">
              ✦
            </span>

            <span className="text-2xl font-bold tracking-wide">
              Nexora <span className="gradient-text">AI</span>
            </span>
          </Link>

          {/* Card */}
          <div className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#141429]/95 via-[#101020]/95 to-[#19132B]/95 p-6 shadow-[0_0_50px_rgba(87,49,160,0.15)] backdrop-blur-2xl sm:p-8">

            {/* Top glow */}
            <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-400 to-transparent" />

            {/* Header */}
            <div className="mb-6 text-center">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-[#D0B9FF]">
                <span>✦</span>
                Join Nexora AI
              </div>

              <h1 className="text-3xl font-bold tracking-tight">
                Create Your <span className="gradient-text">Account</span>
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Start exploring your intelligent workspace.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  <span className="mr-2 text-purple-300">✧</span>
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={50}
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  <span className="mr-2 text-purple-300">✧</span>
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  maxLength={254}
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  <span className="mr-2 text-purple-300">✧</span>
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    maxLength={128}
                    className={`${inputClass} pr-20`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-purple-300 transition hover:text-white"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  At least 8 characters, including uppercase,
                  lowercase, a number and a special character.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  <span className="mr-2 text-purple-300">✧</span>
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    maxLength={128}
                    className={`${inputClass} pr-20`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-purple-300 transition hover:text-white"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-300"
                >
                  {error}
                </div>
              )}

              {/* Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="group relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#8157F5] via-[#7042E8] to-[#6034D7] py-3.5 font-semibold text-white shadow-[0_8px_25px_rgba(99,52,215,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(129,87,245,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-[100%]" />

                <span className="relative">
                  {isLoading
                    ? "Creating Account..."
                    : "✦  Create Account"}
                </span>
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />

              <span className="whitespace-nowrap text-[10px] font-medium tracking-[0.2em] text-gray-500">
                ALREADY A MEMBER?
              </span>

              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            {/* Login link */}
            <p className="text-center text-sm text-gray-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#B69CFF] transition hover:text-white"
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-xs text-gray-500">
            © 2026 Nexora AI. Your Intelligent Workspace.
          </p>

          {/* Back */}
          <div className="mt-4 text-center">
            <Link
              href="/"
              className="text-xs text-gray-500 transition hover:text-purple-300"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}