const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const bcrypt = require("bcryptjs");

const User = sequelize.define(
  "User",
  {
    // id
    id: {
      type: DataTypes.UUID, // UUID use karo, integer nahi
      defaultValue: DataTypes.UUIDV4, // Automatically generate karo
      primaryKey: true,
    },

    // ============================================================
    // BASIC INFO
    // ============================================================
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true, // Ek email ek hi baar
      validate: {
        isEmail: true, // Sequelize email validation
      },
      set(value) {
        // Email hamesha lowercase me store karo
        this.setDataValue("email", value.toLowerCase().trim());
      },
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    avatar: {
      type: DataTypes.TEXT, // Profile picture URL
      allowNull: true,
    },

    // ============================================================
    // PASSWORD (null ho sakta hai OAuth users ke liye)
    // ============================================================
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: true, // OAuth users ka password nahi hota
    },

    // ============================================================
    // AUTH PROVIDER
    // ============================================================
    authProvider: {
      type: DataTypes.ENUM("local", "google", "github"),
      defaultValue: "local",
    },

    // ============================================================
    // EMAIL VERIFICATION
    // ============================================================
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    emailVerificationToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    emailVerificationExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // ============================================================
    // PASSWORD RESET
    // ============================================================
    passwordResetToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    passwordResetExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // ============================================================
    // MFA (Multi-Factor Authentication)
    // ============================================================
    isMfaEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    mfaSecret: {
      type: DataTypes.STRING, // TOTP secret — ENCRYPTED store karo production me
      allowNull: true,
    },

    // MFA backup codes (one-time use)
    mfaBackupCodes: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },

    // ============================================================
    // ACCOUNT STATUS
    // ============================================================
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    // Account lockout ke liye
    failedLoginAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    lockedUntil: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // ============================================================
    // SSO CONFIG
    // ============================================================
    ssoProvider: {
      type: DataTypes.STRING, // 'okta', 'azure', 'auth0', etc.
      allowNull: true,
    },

    // ============================================================
    // ROLES (RBAC ke liye)
    // ============================================================
    role: {
      type: DataTypes.ENUM("user", "admin", "superadmin"),
      defaultValue: "user",
    },

    // ============================================================
    // TRACKING
    // ============================================================
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    lastLoginIp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "users",
    timestamps: true,

    defaultScope: {
      attributes: {
        exclude: [
          "passwordHash",
          "mfaSecret",
          "mfaBackupCodes",
          "emailVerificationToken",
          "passwordResetToken",
        ],
      },
    },
    scopes: {
      withPassword: {
        attributes: {},
      },
    },
  },
);


// Instance Methods
User.prototype.comparePassword= async function(enteredPassword){
  if(!this.passwordHash) return false;
  return await bcrypt.compare(enteredPassword, this.passwordHash)
}

User.prototype.isLocked = function(){
  if(this.lockedUntil && this.lockedUntil > new Date()){
    return true;
  }
  return false;
}

User.beforeSave(async (user) => {
  if (user.changed('passwordHash') && user.passwordHash) {
    // bcrypt.hash(password, saltRounds)
    // saltRounds = 12 → production grade security
    // Jitna zyada saltRounds, utna slow (intentionally!)
    user.passwordHash = await bcrypt.hash(user.passwordHash, 12);
  }
});

module.exports = { User };