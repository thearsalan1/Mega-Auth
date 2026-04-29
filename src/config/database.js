const { Sequelize } = require("sequelize");
const logger = require("./logger");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || "loaclhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },

    logging:
      process.env.NODE_ENV === "development"
        ? (msg) => logger.debug(msg)
        : false,

    define: {
      timestamps: true,
      freezeTableName: true,
      underscored: true,
    },
  },
);

const connectDB = async () => {
  await sequelize.authenticate();

  await sequelize.sync({ alter: process.env.NODE_ENV === "development" });
};

module.exports = { sequelize, connectDB };
