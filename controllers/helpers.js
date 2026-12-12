const crypto = require("node:crypto");

// Compares a guess with a secret in constant time, so timing can't reveal the secret
function matchesSecret(guess, secret) {
  if (!secret || typeof guess !== "string") {
    return false;
  }

  const given = crypto.createHash("sha256").update(guess).digest();
  const expected = crypto.createHash("sha256").update(secret).digest();
  return crypto.timingSafeEqual(given, expected);
}

// Only lets logged in users through
function requireLogin(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/log-in");
}

// Only lets admins through
function requireAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.is_admin) {
    return next();
  }
  res.status(403).render("error", { title: "Only admins can do that" });
}

module.exports = { matchesSecret, requireLogin, requireAdmin };
