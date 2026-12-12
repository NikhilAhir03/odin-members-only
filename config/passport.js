const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");
const db = require("../db/queries");

// Used when the email doesn't exist, so a wrong email takes as long to check as a wrong password
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await db.getUserByUsername(username.trim());
      const passwordMatches = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

      if (!user || !passwordMatches) {
        return done(null, false, { message: "Incorrect email or password." });
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  })
);

// Only the user's id is stored in the session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.getUserById(id);
    done(null, user ?? false);
  } catch (error) {
    done(error);
  }
});

module.exports = passport;
