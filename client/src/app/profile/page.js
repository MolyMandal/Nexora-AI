"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getPreferences, updatePreferences } from "@/services/api";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Theme preferences
  const [theme, setTheme] = useState("dark");
  const [isThemeSaving, setIsThemeSaving] = useState(false);
  const [themeError, setThemeError] = useState("");

  const isLight = theme === "light";

  useEffect(() => {
    const token = localStorage.getItem("nexora_token");
    const savedUser = localStorage.getItem("nexora_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setEditedName(parsedUser.name || parsedUser.username || "");
    } catch {
      localStorage.removeItem("nexora_user");
      router.replace("/login");
      return;
    }

    setLoading(false);

    // Load saved theme preference
    const loadTheme = async () => {
      try {
        const data = await getPreferences();

        if (data.success && data.preferences) {
          setTheme(data.preferences.theme || "dark");
        }
      } catch (error) {
        console.error("Load Theme Error:", error);
      }
    };

    loadTheme();
  }, [router]);

  // Toggle and save theme
  const handleThemeToggle = async (newTheme) => {
    if (newTheme === theme || isThemeSaving) return;

    try {
      setIsThemeSaving(true);
      setThemeError("");

      const response = await updatePreferences({
        theme: newTheme,
      });

      if (!response.success) {
        throw new Error("Unable to save theme preference.");
      }

      setTheme(newTheme);
      setSuccessMessage("Appearance preference saved!");

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error) {
      console.error("Theme Update Error:", error);
      setThemeError(error.message || "Unable to update theme.");
    } finally {
      setIsThemeSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("nexora_token");
    localStorage.removeItem("nexora_user");

    router.push("/");
    router.refresh();
  };

  // Edit profile
  const handleEdit = () => {
    setEditedName(user.name || user.username || "");
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setEditedName(user.name || user.username || "");
    setErrorMessage("");
    setIsEditing(false);
  };

  // Save profile
  const handleSave = () => {
    const trimmedName = editedName.trim();

    if (!trimmedName) {
      setErrorMessage("Name cannot be empty.");
      return;
    }

    if (trimmedName.length < 2) {
      setErrorMessage("Name must contain at least 2 characters.");
      return;
    }

    const updatedUser = {
      ...user,
      name: trimmedName,
    };

    setUser(updatedUser);
    localStorage.setItem("nexora_user", JSON.stringify(updatedUser));

    setIsEditing(false);
    setErrorMessage("");
    setSuccessMessage("Profile updated successfully!");

    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09091B] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </main>
    );
  }

  const userName = user.name || user.username || "Nexora User";
  const userEmail = user.email || "No email available";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  // Theme classes
  const pageClasses = isLight
    ? "bg-[#F3F1F8] text-[#241B35]"
    : "bg-[#09091B] text-[#F8F7FF]";

  const cardClasses = isLight
    ? "border-[#E5DDF4] bg-white shadow-sm shadow-purple-900/[0.03]"
    : "border-white/10 bg-[#15152D]";

  const innerCardClasses = isLight
    ? "border-[#E5DDF4] bg-white"
    : "border-white/10 bg-[#0D0D20]";

  const mutedClasses = isLight
    ? "text-[#6B647B]"
    : "text-gray-400";

  return (
    <main
      className={`min-h-screen px-5 py-10 transition-colors duration-300 sm:px-10 ${pageClasses}`}
    >
      <div className="mx-auto max-w-5xl">

        {/* BACK BUTTON */}
        <Link
          href="/"
          className={`mb-8 inline-flex items-center gap-2 text-sm transition ${
            isLight
              ? "text-gray-500 hover:text-purple-700"
              : "text-gray-400 hover:text-purple-300"
          }`}
        >
          ← Back to Nexora AI
        </Link>

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">
            My <span className="gradient-text">Profile</span>
          </h1>

          <p className={`mt-2 ${mutedClasses}`}>
            Manage your personal information and account.
          </p>
        </div>

        {/* PROFILE CARD */}
        <div
          className={`overflow-hidden rounded-3xl border shadow-2xl shadow-purple-950/10 transition-colors duration-300 ${cardClasses}`}
        >

          {/* PROFILE BANNER */}
          <div className="relative h-40 overflow-hidden bg-gradient-to-r from-[#30176D] via-[#5930B8] to-[#152A75]">
            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-purple-400/20 blur-3xl" />

            <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="absolute bottom-5 left-6">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-purple-100 backdrop-blur-md">
                ✦ Nexora AI Account
              </span>
            </div>
          </div>

          {/* PROFILE INFORMATION */}
          <div className="px-6 pb-8 sm:px-10">

            {/* AVATAR AND EDIT BUTTON */}
            <div className="-mt-14 mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

              <div className="flex items-end gap-4">
                <div className={`relative z-10 flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl border-4 ${isLight ? "border-white" : "border-[#15152D]"} bg-gradient-to-br from-[#A78BFA] to-[#6034D7] text-3xl font-bold shadow-xl shadow-purple-900/30`}>
                  {initials}
                </div>

                <div className="min-w-0 pb-2">
                  <h2 className="break-words text-2xl font-bold">
                    {userName}
                  </h2>

                  <p className={`mt-1 text-sm ${mutedClasses}`}>
                    Nexora AI Member
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEdit}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${isLight ? "border-[#DDD0FA] bg-[#F5F0FF] text-[#6D28D9] hover:border-[#A78BFA] hover:bg-[#EEE5FF]" : "border-purple-400/20 bg-purple-500/10 text-purple-300 hover:border-purple-400/40 hover:bg-purple-500/20"}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                  </svg>

                  Edit Profile
                </button>
              )}
            </div>

            {/* SUCCESS MESSAGE */}
            {successMessage && (
              <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
                ✓ {successMessage}
              </div>
            )}

            {/* EDIT FORM */}
            {isEditing && (
              <div
                className={`mb-8 rounded-2xl border p-5 sm:p-6 ${innerCardClasses}`}
              >
                <h3 className="mb-5 text-lg font-semibold">
                  Edit Personal Information
                </h3>

                <label
                  htmlFor="profileName"
                  className={`mb-2 block text-sm font-medium ${
                    isLight ? "text-[#514663]" : "text-gray-300"
                  }`}
                >
                  Full Name
                </label>

                <input
                  id="profileName"
                  type="text"
                  value={editedName}
                  onChange={(e) => {
                    setEditedName(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="Enter your full name"
                  maxLength={50}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition placeholder:text-gray-500 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 ${
                    isLight
                      ? "border-[#E5DDF4] bg-white text-[#241B35]"
                      : "border-white/10 bg-[#15152D] text-white"
                  }`}
                />

                <p className={`mt-2 text-xs ${mutedClasses}`}>
                  Your name will be displayed on your Nexora AI profile.
                </p>

                {errorMessage && (
                  <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                    {errorMessage}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8157F5] to-[#6034D7] px-5 py-3 text-sm font-semibold shadow-lg shadow-purple-900/30 transition hover:scale-[1.02]"
                  >
                    ✓ Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    className={`rounded-xl border px-5 py-3 text-sm font-semibold transition ${
                      isLight
                        ? "border-[#E5DDF4] text-[#514663] hover:bg-[#F3F1F8]"
                        : "border-white/10 text-gray-300 hover:bg-white/5"
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* PROFILE DETAILS */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2">

              {/* NAME */}
              <div className={`rounded-2xl border p-5 ${innerCardClasses}`}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-xl bg-[#F0E9FF] p-3 text-[#7C3AED]">
                    ♙
                  </div>

                  <span className={`text-sm ${mutedClasses}`}>
                    Full Name
                  </span>
                </div>

                <p className="break-words font-medium">
                  {userName}
                </p>
              </div>

              {/* EMAIL */}
              <div className={`rounded-2xl border p-5 ${innerCardClasses}`}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-xl bg-[#EAF3FF] p-3 text-[#2563EB]">
                    ✉
                  </div>

                  <span className={`text-sm ${mutedClasses}`}>
                    Email Address
                  </span>
                </div>

                <p className="break-all font-medium">
                  {userEmail}
                </p>
              </div>

              {/* ACCOUNT STATUS */}
              <div className={`rounded-2xl border p-5 ${innerCardClasses}`}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-xl bg-[#E9FBF1] p-3 text-[#15803D]">
                    ⚙
                  </div>

                  <span className={`text-sm ${mutedClasses}`}>
                    Account Status
                  </span>
                </div>

                <p className="font-medium text-green-400">
                  Active
                </p>
              </div>

              {/* WORKSPACE */}
              <div className={`rounded-2xl border p-5 ${innerCardClasses}`}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-xl bg-[#F0E9FF] p-3 text-[#7C3AED]">
                    ✦
                  </div>

                  <span className={`text-sm ${mutedClasses}`}>
                    Workspace
                  </span>
                </div>

                <p className="font-medium">
                  Nexora AI
                </p>
              </div>

              {/* MEMBER SINCE */}
              {memberSince && (
                <div
                  className={`rounded-2xl border p-5 sm:col-span-2 ${innerCardClasses}`}
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-xl bg-[#EAF3FF] p-3 text-[#2563EB]">
                      ▣
                    </div>

                    <span className={`text-sm ${mutedClasses}`}>
                      Member Since
                    </span>
                  </div>

                  <p className="font-medium">
                    {memberSince}
                  </p>
                </div>
              )}
            </div>

            {/* PREFERENCES */}
            <div className="mt-8">
              <div
                className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${cardClasses}`}
              >
                {/* Decorative glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl" />

                <div className="relative">
                  {/* Preferences Header */}
                  <div className="mb-8 flex items-center gap-4">
                    <div className="rounded-2xl bg-gradient-to-br from-[#8157F5] to-[#6034D7] p-4 text-white shadow-lg shadow-purple-900/20">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-1.7 2.94-.08-.03a1.65 1.65 0 0 0-1.7.37l-.06.06h-3.4l-.04-.08a1.65 1.65 0 0 0-1.4-.98 1.65 1.65 0 0 0-1.4.61l-.05.06-2.94-1.7.03-.08a1.65 1.65 0 0 0-.37-1.7l-.06-.06v-3.4l.08-.04a1.65 1.65 0 0 0 .98-1.4 1.65 1.65 0 0 0-.61-1.4l-.06-.05 1.7-2.94.08.03a1.65 1.65 0 0 0 1.7-.37l.06-.06h3.4l.04.08a1.65 1.65 0 0 0 1.4.98 1.65 1.65 0 0 0 1.4-.61l.05-.06 2.94 1.7-.03.08a1.65 1.65 0 0 0 .37 1.7l.06.06v3.4l-.08.04Z" />
                      </svg>
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Preferences
                      </h2>

                      <p className={`mt-1 text-sm ${mutedClasses}`}>
                        Customize your Nexora AI experience
                      </p>
                    </div>
                  </div>

                  {/* APPEARANCE */}
                  <div
                    className={`rounded-2xl border p-5 sm:p-6 ${innerCardClasses}`}
                  >
                    <div className="mb-6 flex items-start gap-4">
                      <div className="rounded-xl bg-[#F0E9FF] p-3 text-[#7C3AED]">
                        ☼
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Appearance
                        </h3>

                        <p className={`mt-1 text-sm ${mutedClasses}`}>
                          Choose how Nexora AI looks on your device.
                        </p>
                      </div>
                    </div>

                    {/* THEME OPTIONS */}
                    <div className="grid gap-4 sm:grid-cols-2">

                      {/* DARK MODE */}
                      <button
                        type="button"
                        onClick={() => handleThemeToggle("dark")}
                        disabled={isThemeSaving}
                        className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                          theme === "dark"
                            ? (isLight ? "border-[#8B5CF6] bg-[#F5F0FF] ring-2 ring-[#8B5CF6]/20" : "border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/20")
                            : isLight
                              ? "border-[#E5DDF4] bg-white hover:border-[#A78BFA] hover:bg-[#FAF7FF]"
                              : "border-white/10 bg-[#15152D] hover:border-purple-400/40"
                        } disabled:opacity-50`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#09091B] text-xl text-purple-300">
                            ☾
                          </div>

                          {theme === "dark" && (
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isLight ? "bg-[#EDE4FF] text-[#6D28D9]" : "bg-purple-500/20 text-purple-300"}`}>
                              ✓ Active
                            </span>
                          )}
                        </div>

                        <h4 className="font-semibold">
                          Dark Mode
                        </h4>

                        <p className={`mt-1 text-xs ${mutedClasses}`}>
                          A comfortable dark appearance.
                        </p>

                        {/* Preview */}
                        <div className="mt-4 rounded-xl border border-white/10 bg-[#09091B] p-3">
                          <div className="mb-2 h-2 w-16 rounded-full bg-purple-500" />
                          <div className="mb-2 h-2 w-full rounded-full bg-white/10" />
                          <div className="h-2 w-3/4 rounded-full bg-white/10" />
                        </div>
                      </button>

                      {/* LIGHT MODE */}
                      <button
                        type="button"
                        onClick={() => handleThemeToggle("light")}
                        disabled={isThemeSaving}
                        className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                          theme === "light"
                            ? "border-[#8B5CF6] bg-[#F5F0FF] ring-2 ring-[#8B5CF6]/20"
                            : isLight
                              ? "border-[#E5DDF4] bg-white hover:border-[#A78BFA] hover:bg-[#FAF7FF]"
                              : "border-white/10 bg-[#15152D] hover:border-purple-400/40"
                        } disabled:opacity-50`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F7FC] text-xl text-purple-700">
                            ☀
                          </div>

                          {theme === "light" && (
                            <span className="rounded-full bg-[#EDE4FF] px-3 py-1 text-xs font-semibold text-[#6D28D9]">
                              ✓ Active
                            </span>
                          )}
                        </div>

                        <h4 className="font-semibold">
                          Light Mode
                        </h4>

                        <p className={`mt-1 text-xs ${mutedClasses}`}>
                          A bright and clean appearance.
                        </p>

                        {/* Preview */}
                        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-3">
                          <div className="mb-2 h-2 w-16 rounded-full bg-purple-500" />
                          <div className="mb-2 h-2 w-full rounded-full bg-[#E8E3F0]" />
                          <div className="h-2 w-3/4 rounded-full bg-[#E8E3F0]" />
                        </div>
                      </button>
                    </div>

                    {/* SAVING STATUS */}
                    <div className="mt-5">
                      {isThemeSaving && (
                        <p className="text-sm text-purple-400">
                          Saving appearance preference...
                        </p>
                      )}

                      {themeError && (
                        <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                          {themeError}
                        </div>
                      )}

                      {!themeError && !isThemeSaving && (
                        <p className={`text-xs ${mutedClasses}`}>
                          Your appearance preference is saved to your account.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIONS */}
            <div
              className={`mt-8 flex flex-col gap-4 border-t pt-8 sm:flex-row ${
                isLight ? "border-gray-200" : "border-white/10"
              }`}
            >
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/40 hover:bg-red-500/20"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" x2="9" y1="12" y2="12" />
                </svg>

                Logout
              </button>

              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#8157F5] to-[#6034D7] px-5 py-3 text-sm font-semibold shadow-lg shadow-purple-900/30 transition hover:scale-[1.02]"
              >
                Go to Workspace
              </Link>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <p className={`mt-8 text-center text-xs ${mutedClasses}`}>
          © 2026 Nexora AI. Your Intelligent Workspace.
        </p>
      </div>
    </main>
  );
}
