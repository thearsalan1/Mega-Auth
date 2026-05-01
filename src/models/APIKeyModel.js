const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const ApiKey = sequelize.define(
  "ApiKey",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
    },

    // Human-readable naam (jaise "Production API Key", "Test Key")
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Hashed key — kabhi raw store nahi karte
    keyHash: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    // Key ka prefix (lookup ke liye, full hash se pehle)
    // Format: ak_live_XXXXXXXX
    keyPrefix: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    // Permissions/Scopes — kya kya kar sakti hai ye key
    scopes: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: ["read"], // Default: sirf read
    },

    // Active ya revoked
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    // Kab expire hogi (null = kabhi nahi)
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Last use tracking
    lastUsedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    lastUsedIp: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // Rate limit per key
    rateLimit: {
      type: DataTypes.INTEGER,
      defaultValue: 1000, // Requests per hour
    },
  },
  {
    tableName: "api_keys",
    timestamps: true,
  },
);

module.exports = { ApiKey };
