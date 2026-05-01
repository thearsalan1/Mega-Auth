require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
const logger = require("./src/config/logger");
const { connectDB } = require("./src/config/database");
const { connectRedis } = require("./src/config/redis");
const { sessionStore } = require("./src/config/session");

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());

// Cors middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
  }),
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Logging middleware

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(
    morgan("combined", {
      stream: { write: (msg) => console.log(msg.trim()) },
    }),
  );
}

// Session middleware
app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    name: "sessionId",
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: parseInt(process.env.SESSION_MAX_AGE) || 86400000,
    },
  }),
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: "Not Found" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    logger.info("✅ PostgreSQL connected");

    await connectRedis();
    logger.info("Redis connected");

    app.listen(PORT, () => {
      logger.info(
        `✅ Server running on port ${PORT} in ${process.env.NODE_ENV} mode`,
      );
      logger.info(`🔒 Full Auth System Ready!`);
    });
  } catch (error) {
    logger.error("Server startup failed", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
