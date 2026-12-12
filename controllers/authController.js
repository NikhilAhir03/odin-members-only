const bcrypt = require("bcryptjs");
const { body, validationResult, matchedData } = require("express-validator");
const passport = require("../config/passport");
const db = require("../db/queries");

const validateSignUp = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("Please enter your first name.")
    .isLength({ max: 50 })
    .withMessage("Your first name can be at most 50 characters long."),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Please enter your last name.")
    .isLength({ max: 50 })
    .withMessage("Your last name can be at most 50 characters long."),
  body("username")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .isLength({ max: 255 })
    .withMessage("Your email address is too long.")
    .custom(async (username) => {
      if (await db.getUserByUsername(username)) {
        throw new Error("There is already an account with that email address.");
      }
      return true;
    }),
  body("password")
    .isLength({ min: 8, max: 72 })
    .withMessage("Your password must be between 8 and 72 characters long."),
  body("confirmPassword")
    .custom((confirmPassword, { req }) => confirmPassword === req.body.password)
    .withMessage("The passwords don't match."),
];

function signUpForm(req, res) {
  res.render("signUp", { title: "Sign up", values: {}, errors: [] });
}

const signUp = [
  validateSignUp,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      // Passwords are never sent back to the form
      const { password, confirmPassword, ...values } = req.body;
      return res.status(400).render("signUp", { title: "Sign up", values, errors: errors.array() });
    }

    const { firstName, lastName, username, password } = matchedData(req);
    const passwordHash = await bcrypt.hash(password, 10);
    let user;

    try {
      user = await db.createUser({ firstName, lastName, username, passwordHash });
    } catch (error) {
      // 23505 means the email was taken by someone signing up at the same moment
      if (error.code === "23505") {
        return res.status(400).render("signUp", {
          title: "Sign up",
          values: { firstName, lastName, username },
          errors: [{ msg: "There is already an account with that email address." }],
        });
      }
      throw error;
    }

    // Log the new user in straight away
    req.login(user, (error) => {
      if (error) {
        return next(error);
      }
      res.redirect("/join");
    });
  },
];

function logInForm(req, res) {
  // Passport stores the reason for a failed login in req.session.messages
  const messages = req.session.messages ?? [];
  req.session.messages = [];
  res.render("logIn", { title: "Log in", error: messages.at(-1) });
}

const logIn = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/log-in",
  failureMessage: true,
});

function logOut(req, res, next) {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    res.redirect("/");
  });
}

module.exports = { signUpForm, signUp, logInForm, logIn, logOut };
