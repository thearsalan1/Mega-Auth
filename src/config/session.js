const session = require("express-session");
const { RedisStore } = require("connect-redis");

const { redisClient } = require("./redis");

const sessionStore = new RedisStore({
  client: redisClient,
  prefix: "session:",
  ttl: parseInt(process.env.SESSION_MAX_AGE, 10) / 1000 || 86400,
});

module.exports = { sessionStore };
