const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const { User } = require("./User");

const OAuthAccount = sequelize.define(
  "OAuthAccount",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    provider: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    providerId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    accessToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    refreshToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    providerData: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    tableName: "oauth_accounts",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["provider", "provider_id"],
      },
    ],
  },
);

OAuthAccount.belongsTo(User, { foreignKey: "userId" });
User.hasMany(OAuthAccount, { foreignKey: "userId" });

module.exports = { OAuthAccount };
