const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const GitHubStrategy = require("passport-github2").Strategy;
const { User } = require("../models/User.js");
const { Oauthaccount } = require("../models/Oauthaccount");
const logger = require("./logger");

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (userId, done) => {
  try {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["passwordHash"] },
    });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// GOOGLE OAUTH 2.0 + OIDC STRATEGY

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ["openid", "profile", "email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let oauthaccount = await OAuthAccount.findOne({
          where: { provider: "google", providerId: profile.id },
          include: [{ model: User }],
        });
        if (oauthaccount) {
          logger.info(
            `Google OAuth: Existing user login - ${oauthaccount.User.email}`,
          );
          return done(null, oauthaccount.User);
        }
        let user = await User.findOne({
          where: {
            email: profile.emails[0].value,
          },
        });
        if (!user) {
          user = await User.create({
            email: profile.emails[0].value,
            name: profile.displayName,
            avatar: profile.photos?.[0]?.value,
            isEmailVerified: true,
            authProvider: "google",
          });
          logger.info(`Google OAuth: New user created - ${user.email}`);
        }

        await OAuthAccount.create({
          userId: user.id,
          provider: "google",
          providerId: profile.id,
          accessToken,
          refreshToken,
          providerData: JSON.stringify(profile._json),
        });
        return done(null, user);
      } catch (error) {
        logger.error("Google OAuth Error:", error);
        return done(error, null);
      }
    },
  ),
);

// GITHUB OAUTH 2.0 STRATEGY
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      scope: ["user:email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let oauthaccount = await Oauthaccount.findOne({
          where: {
            provider: "github",
            providerId: profile.id,
          },
          include: [{ model: User }],
        });

        if (oauthaccount) {
          return done(null, oauthaccount.User);
        }

        const email = profile.email?.[0]?.value;
        if (!email) {
          return done(new Error("No email form github"), null);
        }

        let user = await User.findOne({ where: { email } });
        if (!user) {
          user = await User.create({
            email,
            name: profile.displayName || profile.username,
            avatar: profile.photos?.[0].value,
            isEmailVerified: true,
            authProvider: "github",
          });
        }
        await Oauthaccount.create({
          userId: user.id,
          provider: "github",
          providerId: profile.id,
          accessToken,
          providerData: JSON.stringify(profile._json),
        });
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

module.exports = passport;
