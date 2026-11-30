"use client";

import { useEffect, useState } from "react";
import { getAdminOverview } from "@/services/api";

export default function AdminDashboard({ theme = "dark" }) {
  const isLight = theme === "light";

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageClasses = isLight
    ? "text-[#241B35]"
    : "text-white";

  const cardClasses = isLight
    ? "border-gray-200 bg-white"
    : "border-white/10 bg-white/[0.03]";

  const mutedClasses = isLight
    ? "text-gray-500"
    : "text-gray-400";

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminOverview();

      if (!data.success) {
        throw new Error("Unable to load admin analytics.");
      }

      setAnalytics(data);
    } catch (err) {
      console.error("Admin Dashboard Error:", err);

      setError(
        err.message || "Unable to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />

          <p className={mutedClasses}>
            Loading admin analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
        <h2 className="font-semibold text-red-400">
          Dashboard Error
        </h2>

        <p className="mt-2 text-sm text-red-400/80">
          {error}
        </p>

        <button
          onClick={loadAnalytics}
          className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500"
        >
          Retry
        </button>
      </div>
    );
  }

    const stats = analytics?.stats || analytics?.overview || analytics || {};

    const users = stats.users || {};
    const conversations = stats.conversations || {};
    const messages = stats.messages || {};
    const feedback = stats.feedback || {};

    const adminCount = users.admin ?? users.admins ?? 0;
  const statCards = [
    {
      title: "Total Users",
      value: users.total ?? 0,
      subtitle: `${users.active ?? 0} active`,
      icon: "♙",
      color: "purple",
    },
    {
      title: "Conversations",
      value: conversations.total ?? 0,
      subtitle: `${conversations.archived ?? 0} archived`,
      icon: "▤",
      color: "blue",
    },
    {
      title: "Total Messages",
      value: messages.total ?? 0,
      subtitle: `${messages.user ?? 0} user messages`,
      icon: "✉",
      color: "cyan",
    },
    {
      title: "Feedback",
      value: feedback.total ?? 0,
      subtitle: `${feedback.positive ?? 0} positive`,
      icon: "♡",
      color: "pink",
    },
  ];

 const chartData = analytics?.charts?.last7Days || [];

const dailyRegistrations =
  analytics?.dailyRegistrations ||
  analytics?.registrationTrend ||
  chartData.map((item) => ({
    date: item.date || item._id,
    count: item.users ?? item.count ?? 0,
  }));

const dailyMessages =
  analytics?.dailyMessages ||
  analytics?.messageTrend ||
  chartData.map((item) => ({
    date: item.date || item._id,
    count: item.messages ?? item.count ?? 0,
  }));

const recentUsers = analytics?.recent?.users || analytics?.recentUsers || [];

const recentConversations =
  analytics?.recent?.conversations ||
  analytics?.recentConversations ||
  [];

const recentFeedback =
  analytics?.recent?.feedback ||
  analytics?.recentFeedback ||
  [];

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateShort = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  const getBarHeight = (value, items) => {
    const max = Math.max(
      ...items.map((item) => item.count || item.total || 0),
      1
    );

    return `${Math.max(((value / max) * 100), 5)}%`;
  };

  const renderBarChart = (items, label, isRegistration = false) => {
    if (!items?.length) {
      return (
        <p className={`py-10 text-center text-sm ${mutedClasses}`}>
          No data available yet.
        </p>
      );
    }

    return (
      <div className="flex h-48 items-end gap-3 overflow-x-auto pb-2">
        {items.map((item, index) => {
          const value = item.count ?? item.total ?? 0;

          return (
            <div
              key={item._id || item.date || index}
              className="flex min-w-[35px] flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-xs font-medium text-purple-500">
                {value}
              </span>

              <div className="flex h-36 w-full items-end justify-center">
                <div
                  className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 ${
                    isLight
                      ? "bg-gradient-to-t from-purple-600 to-purple-400"
                      : "bg-gradient-to-t from-purple-700 to-purple-400"
                  }`}
                  style={{
                    height: getBarHeight(value, items),
                  }}
                  title={`${label}: ${value}`}
                />
              </div>

              <span className={`text-[10px] ${mutedClasses}`}>
                {formatDateShort(item.date || item._id)}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`space-y-8 ${pageClasses}`}>
      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-600/20 via-[#17132D] to-blue-600/10 p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-xs text-purple-400">
            ✦ Admin Control Center
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Admin Dashboard
          </h1>

          <p className={`mt-2 text-sm ${mutedClasses}`}>
            Monitor users, conversations and platform activity.
          </p>

          <button
            onClick={loadAnalytics}
            className="mt-5 rounded-xl border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-400 transition hover:bg-purple-500/20"
          >
            ↻ Refresh Analytics
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className={`rounded-2xl border p-5 transition hover:-translate-y-1 ${cardClasses}`}
          >
            <div className="mb-5 flex items-center justify-between">
              <p className={`text-sm ${mutedClasses}`}>
                {card.title}
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-xl text-purple-400">
                {card.icon}
              </span>
            </div>

            <h3 className="text-3xl font-bold">
              {card.value.toLocaleString()}
            </h3>

            <p className={`mt-2 text-xs ${mutedClasses}`}>
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* USER BREAKDOWN */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className={`rounded-2xl border p-6 ${cardClasses}`}>
          <h2 className="text-lg font-semibold">
            User Overview
          </h2>

          <p className={`mt-1 text-sm ${mutedClasses}`}>
            Account status breakdown
          </p>

          <div className="mt-6 space-y-5">
            {[
              ["Active Users", users.active ?? 0, "bg-emerald-500"],
              ["Inactive Users", users.inactive ?? 0, "bg-amber-500"],
              ["Administrators", adminCount, "bg-purple-500"],
            ].map(([label, value, color]) => {
              const total = users.total || 1;
              const percentage = (value / total) * 100;

              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={mutedClasses}>{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>

                  <div
                    className={`h-2 overflow-hidden rounded-full ${
                      isLight ? "bg-gray-100" : "bg-white/5"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MESSAGE BREAKDOWN */}
        <div className={`rounded-2xl border p-6 ${cardClasses}`}>
          <h2 className="text-lg font-semibold">
            Message Overview
          </h2>

          <p className={`mt-1 text-sm ${mutedClasses}`}>
            Message distribution
          </p>

          <div className="mt-6 space-y-5">
            {[
              ["User Messages", messages.user ?? 0, "bg-blue-500"],
              ["AI Messages", messages.assistant ?? 0, "bg-purple-500"],
            ].map(([label, value, color]) => {
              const total =
                (messages.user || 0) +
                (messages.assistant || 0) || 1;

              const percentage = (value / total) * 100;

              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={mutedClasses}>{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>

                  <div
                    className={`h-2 overflow-hidden rounded-full ${
                      isLight ? "bg-gray-100" : "bg-white/5"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ACTIVITY CHARTS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className={`rounded-2xl border p-6 ${cardClasses}`}>
          <h2 className="text-lg font-semibold">
            User Registrations
          </h2>

          <p className={`mt-1 text-sm ${mutedClasses}`}>
            Registrations over the last 7 days
          </p>

          <div className="mt-6">
            {renderBarChart(
              dailyRegistrations,
              "Registrations",
              true
            )}
          </div>
        </div>

        <div className={`rounded-2xl border p-6 ${cardClasses}`}>
          <h2 className="text-lg font-semibold">
            Message Activity
          </h2>

          <p className={`mt-1 text-sm ${mutedClasses}`}>
            Messages over the last 7 days
          </p>

          <div className="mt-6">
            {renderBarChart(dailyMessages, "Messages")}
          </div>
        </div>
      </div>

      {/* RECENT USERS */}
      <div className={`rounded-2xl border p-6 ${cardClasses}`}>
        <h2 className="text-lg font-semibold">
          Recent Users
        </h2>

        <p className={`mt-1 text-sm ${mutedClasses}`}>
          Latest registered accounts
        </p>

        {recentUsers.length === 0 ? (
          <p className={`mt-6 text-sm ${mutedClasses}`}>
            No users available.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr className={`border-b ${
                  isLight ? "border-gray-200" : "border-white/10"
                }`}>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Joined</th>
                </tr>
              </thead>

              <tbody>
                {recentUsers.map((user) => (
                  <tr
                    key={user._id}
                    className={`border-b ${
                      isLight
                        ? "border-gray-100"
                        : "border-white/5"
                    }`}
                  >
                    <td className="py-4 font-medium">
                      {user.name || "Unknown"}
                    </td>

                    <td className={`py-4 ${mutedClasses}`}>
                      {user.email || "—"}
                    </td>

                    <td className="py-4">
                      <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-400">
                        {user.role || "user"}
                      </span>
                    </td>

                    <td className={`py-4 ${mutedClasses}`}>
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RECENT CONVERSATIONS */}
      <div className={`rounded-2xl border p-6 ${cardClasses}`}>
        <h2 className="text-lg font-semibold">
          Recent Conversations
        </h2>

        <p className={`mt-1 text-sm ${mutedClasses}`}>
          Latest platform conversations
        </p>

        {recentConversations.length === 0 ? (
          <p className={`mt-6 text-sm ${mutedClasses}`}>
            No conversations available.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {recentConversations.map((conversation) => (
              <div
                key={conversation._id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  isLight
                    ? "border-gray-100 bg-gray-50"
                    : "border-white/5 bg-white/[0.02]"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {conversation.title || "Untitled Conversation"}
                  </p>

                  <p className={`mt-1 text-xs ${mutedClasses}`}>
                    {conversation.user?.name ||
                      conversation.user?.email ||
                      "Unknown user"}
                  </p>
                </div>

                <p className={`shrink-0 text-xs ${mutedClasses}`}>
                  {formatDate(conversation.updatedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RECENT FEEDBACK */}
      <div className={`rounded-2xl border p-6 ${cardClasses}`}>
        <h2 className="text-lg font-semibold">
          Recent Feedback
        </h2>

        <p className={`mt-1 text-sm ${mutedClasses}`}>
          Latest feedback submitted by users
        </p>

        {recentFeedback.length === 0 ? (
          <p className={`mt-6 text-sm ${mutedClasses}`}>
            No feedback available.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {recentFeedback.map((item) => (
              <div
                key={item._id}
                className={`rounded-xl border p-4 ${
                  isLight
                    ? "border-gray-100 bg-gray-50"
                    : "border-white/5 bg-white/[0.02]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      item.type === "positive" ||
                      item.rating === "positive" ||
                      item.isPositive
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {item.type ||
                      item.rating ||
                      (item.isPositive ? "Positive" : "Feedback")}
                  </span>

                  <span className={`text-xs ${mutedClasses}`}>
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <p className={`mt-3 text-sm ${mutedClasses}`}>
                  {item.message?.content ||
                    item.content ||
                    item.comment ||
                    "Feedback submitted"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}