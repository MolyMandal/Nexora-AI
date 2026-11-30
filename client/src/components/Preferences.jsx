
"use client";

import { useEffect, useState } from "react";
import {
  getPreferences,
  updatePreferences,
} from "@/services/api";

export default function Preferences({
  onThemeChange,
  onAssistantNameChange,
}) {
  const [theme, setTheme] = useState("dark");
  const [assistantName, setAssistantName] = useState("Nexora AI");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isLight = theme === "light";

  // Load saved preferences from MongoDB.
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getPreferences();

        if (response.success && response.preferences) {
          const savedTheme = response.preferences.theme || "dark";
          const savedName =
            response.preferences.assistantName || "Nexora AI";

          setTheme(savedTheme);
          setAssistantName(savedName);

          onThemeChange?.(savedTheme);
          onAssistantNameChange?.(savedName);
        }
      } catch (err) {
        console.error("Load Preferences Error:", err);
        setError(err.message || "Unable to load preferences.");
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, [onThemeChange, onAssistantNameChange]);

  // Save preferences to MongoDB.
  const handleSave = async (e) => {
    e.preventDefault();

    const trimmedName = assistantName.trim();

    if (trimmedName.length < 2) {
      setError("Assistant name must contain at least 2 characters.");
      setSuccess("");
      return;
    }

    if (trimmedName.length > 30) {
      setError("Assistant name cannot exceed 30 characters.");
      setSuccess("");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const response = await updatePreferences({
        theme,
        assistantName: trimmedName,
      });

      if (!response.success) {
        throw new Error("Unable to save preferences.");
      }

      // Update dashboard immediately after successful save.
      setAssistantName(trimmedName);
      onThemeChange?.(theme);
      onAssistantNameChange?.(trimmedName);

      setSuccess("Your preferences have been saved successfully.");
    } catch (err) {
      console.error("Save Preferences Error:", err);
      setError(err.message || "Unable to save preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state.
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className={`text-sm ${
          isLight ? "text-purple-600" : "text-purple-300"
        }`}>
          Loading your preferences...
        </p>
      </div>
    );
  }

  // Reusable theme classes.
  const sectionClass = isLight
    ? "border-[#E8E2F0] bg-white shadow-sm"
    : "border-white/10 bg-white/[0.03]";

  const headingClass = isLight
    ? "text-[#241B35]"
    : "text-white";

  const descriptionClass = isLight
    ? "text-[#8B8498]"
    : "text-gray-400";

  const labelClass = isLight
    ? "text-[#514760]"
    : "text-gray-300";

  const inputClass = isLight
    ? "border-[#E5DDF0] bg-[#F8F7FC] text-[#241B35] placeholder:text-[#A49CAF] focus:border-purple-400"
    : "border-white/10 bg-black/20 text-white placeholder:text-gray-600 focus:border-purple-400";

  return (
    <div className="mx-auto w-full max-w-4xl">

      {/* HEADER */}
      <div className="mb-10">
        <div
          className={`mb-3 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium ${
            isLight
              ? "border-purple-200 bg-purple-50 text-purple-700"
              : "border-purple-400/30 bg-purple-500/10 text-purple-300"
          }`}
        >
          ✦ Personalization
        </div>

        <h1 className={`text-3xl font-bold tracking-tight sm:text-4xl ${headingClass}`}>
          Preferences
        </h1>

        <p className={`mt-3 text-sm ${descriptionClass}`}>
          Customize your Nexora AI experience according to your
          preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-7">

        {/* APPEARANCE */}
        <section className={`rounded-2xl border p-6 ${sectionClass}`}>
          <div className="mb-6">
            <h2 className={`text-lg font-semibold ${headingClass}`}>
              Appearance
            </h2>

            <p className={`mt-1 text-sm ${descriptionClass}`}>
              Choose the visual theme for your workspace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {/* DARK MODE */}
            <button
              type="button"
              onClick={() => {
                setTheme("dark");
                setSuccess("");
                setError("");
              }}
              className={`rounded-xl border p-4 text-left transition ${
                theme === "dark"
                  ? "border-purple-400 bg-purple-500/10"
                  : isLight
                    ? "border-[#E8E2F0] hover:border-purple-300"
                    : "border-white/10 hover:border-purple-400/40"
              }`}
            >
              <div className="mb-4 overflow-hidden rounded-lg border border-white/10 bg-[#0B0B1E] p-3">
                <div className="mb-3 h-3 w-16 rounded bg-purple-500" />
                <div className="mb-2 h-2 w-full rounded bg-white/20" />
                <div className="h-2 w-2/3 rounded bg-white/10" />
              </div>

              <div className="flex items-center justify-between">
                <span className={`font-medium ${headingClass}`}>
                  Dark Mode
                </span>

                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    theme === "dark"
                      ? "border-purple-400 bg-purple-500 text-white"
                      : "border-gray-400"
                  }`}
                >
                  {theme === "dark" && "✓"}
                </span>
              </div>

              <p className={`mt-1 text-xs ${descriptionClass}`}>
                Midnight navy with purple accents.
              </p>
            </button>

            {/* LIGHT MODE */}
            <button
              type="button"
              onClick={() => {
                setTheme("light");
                setSuccess("");
                setError("");
              }}
              className={`rounded-xl border p-4 text-left transition ${
                theme === "light"
                  ? "border-purple-400 bg-purple-500/10"
                  : isLight
                    ? "border-[#E8E2F0] hover:border-purple-300"
                    : "border-white/10 hover:border-purple-400/40"
              }`}
            >
              <div className="mb-4 overflow-hidden rounded-lg border border-gray-200 bg-[#F8F7FC] p-3">
                <div className="mb-3 h-3 w-16 rounded bg-[#7C3AED]" />
                <div className="mb-2 h-2 w-full rounded bg-[#D8D2E5]" />
                <div className="h-2 w-2/3 rounded bg-[#E9E4F0]" />
              </div>

              <div className="flex items-center justify-between">
                <span className={`font-medium ${headingClass}`}>
                  Light Mode
                </span>

                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    theme === "light"
                      ? "border-purple-400 bg-purple-500 text-white"
                      : "border-gray-400"
                  }`}
                >
                  {theme === "light" && "✓"}
                </span>
              </div>

              <p className={`mt-1 text-xs ${descriptionClass}`}>
                Warm white with lavender accents.
              </p>
            </button>

          </div>
        </section>

        {/* ASSISTANT IDENTITY */}
        <section className={`rounded-2xl border p-6 ${sectionClass}`}>
          <div className="mb-5">
            <h2 className={`text-lg font-semibold ${headingClass}`}>
              Assistant Identity
            </h2>

            <p className={`mt-1 text-sm ${descriptionClass}`}>
              Give your AI assistant a personalized name.
            </p>
          </div>

          <label
            htmlFor="assistantName"
            className={`mb-2 block text-sm font-medium ${labelClass}`}
          >
            AI Assistant Name
          </label>

          <input
            id="assistantName"
            type="text"
            value={assistantName}
            onChange={(e) => {
              setAssistantName(e.target.value);
              setSuccess("");
              setError("");
            }}
            minLength={2}
            maxLength={30}
            placeholder="Enter assistant name"
            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition placeholder:opacity-80 focus:ring-2 focus:ring-purple-400/20 ${inputClass}`}
          />

          <p className={`mt-2 text-xs ${descriptionClass}`}>
            Choose a name between 2 and 30 characters.
          </p>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div
            role="status"
            className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-600"
          >
            ✓ {success}
          </div>
        )}

        {/* SAVE BUTTON */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-gradient-to-r from-[#956BFF] to-[#6438DB] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Preferences"}
          </button>
        </div>

      </form>
    </div>
  );
}
