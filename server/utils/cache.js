const NodeCache = require("node-cache");

// Cache configuration
const cache = new NodeCache({
  stdTTL: 60, // Cache expires after 60 seconds
  checkperiod: 120,
});

// Generate a user-specific cache key
const getUserConversationsCacheKey = (userId) => {
  return `user:${userId}:conversations`;
};

// Clear a user's conversation list cache
const clearUserConversationsCache = (userId) => {
  cache.del(getUserConversationsCacheKey(userId));
};

module.exports = {
  cache,
  getUserConversationsCacheKey,
  clearUserConversationsCache,
};