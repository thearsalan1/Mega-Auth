const redis = require("redis");
const logger = require("./logger");

const clientConfig = {
  socket: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        logger.error("Redis: Max reconnection attempts reached");
        return new Error("Redis connection error");
      }
      return Math.min(retries * 100, 10000);
    },
  },
};

// Password sirf tab add karo jab genuinely set ho
if (process.env.REDIS_PASSWORD && process.env.REDIS_PASSWORD.trim() !== "") {
  clientConfig.password = process.env.REDIS_PASSWORD;
}

const redisClient = redis.createClient(clientConfig);

redisClient.on("error", (err) => {
  logger.error("Redis Client Error:", err);
});

redisClient.on("connect", () => {
  logger.info("Redis: Connecting...");
});

redisClient.on("ready", () => {
  logger.info("Redis:Ready to accept commands");
});

const connectRedis = async () => {
  await redisClient.connect();
};

const blacklistToken = async (tokenId, expirySeconds) => {
  await redisClient.setEx(`token_blacklist:${tokenId}`, expirySeconds);
};

const isTokenBlacklisted = async (tokenId) => {
  const result = await redisClient.get(`token_blacklist:${tokenId}`);
  return result !== null;
};

const storeMagicToken = async (token, userId, expirySeconds) => {
  await redisClient.setEx(
    `magic_link:${token}`,
    expirySeconds,
    userId.toString(),
  );
};

const getMagicTokenUserId = async (token) => {
  return await redisClient.get(`magic_link:${token}`);
};

const deleteMagicToken = async (token) => {
  await redisClient.del(`magic_link:${token}`);
};

const storeTempMfaSecret = async (userId, secret, expirySeconds = 300) => {
  await redisClient.setEx(`mfa_setup:${userId}`, expirySeconds, secret);
};

const getTempMfaSecret = async (userId) => {
  return await redisClient.get(`mfa_setup:${userId}`);
};

const deleteTempMfaSecret = async (userId) => {
  await redisClient.del(`mfa_setup:${userId}`);
};

const storeRefreshTokenFamily = async (familyId, tokenId, expirySeconds) => {
  await redisClient.setEx(`refresh_family:${familyId}`, expirySeconds, tokenId);
};

const getRefreshTokenFamily = async (familyId) => {
  return await redisClient.get(`refresh_family:${familyId}`);
};

const deleteRefreshTokenFamily = async (familyId) => {
  await redisClient.del(`refresh_family:${familyId}`);
};

module.exports = {
  redisClient,
  connectRedis,
  blacklistToken,
  isTokenBlacklisted,
  storeMagicToken,
  getMagicTokenUserId,
  deleteMagicToken,
  storeTempMfaSecret,
  getTempMfaSecret,
  deleteTempMfaSecret,
  storeRefreshTokenFamily,
  getRefreshTokenFamily,
  deleteRefreshTokenFamily,
};
