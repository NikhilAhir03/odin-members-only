const path = require("node:path");
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const pool = require("./db/pool");
const passport = require("./config/passport");
const indexRouter = require("./routes/indexRouter");
const authRouter = require("./routes/authRouter");
const clubRouter = require("./routes/clubRouter");

if (!process.env.SESSION_SECRET) {
  throw new Error("Set the SESSION_SECRET environment variable (see .env.example).");
}

const app = express();
const isProduction = process.env.NODE_ENV === "production";

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Hosting services usually sit behind a proxy, which secure cookies need to know about
if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    store: new PgSession({ pool, tableName: "session" }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
    },
  })
);
app.use(passport.session());

// The logged in user (or undefined) is available in every view
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

app.locals.formatDate = (date) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);

app.use("/", indexRouter);
app.use("/", authRouter);
app.use("/", clubRouter);

app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render("error", { title: "Something went wrong" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Members Only running at http://localhost:${PORT}`);
});
