const db = require("../db/queries");
const { matchesSecret } = require("./helpers");

// The passcodes come from the MEMBER_PASSCODE and ADMIN_PASSCODE environment variables
const pages = {
  member: {
    view: "join",
    title: "Join the club",
    passcode: () => process.env.MEMBER_PASSCODE,
    upgrade: db.makeMember,
  },
  admin: {
    view: "admin",
    title: "Become an admin",
    passcode: () => process.env.ADMIN_PASSCODE,
    upgrade: db.makeAdmin,
  },
};

function passcodeForm(type) {
  const page = pages[type];
  return (req, res) => {
    res.render(page.view, { title: page.title, error: null });
  };
}

function checkPasscode(type) {
  const page = pages[type];
  return async (req, res) => {
    if (!matchesSecret(req.body.passcode, page.passcode())) {
      return res.status(400).render(page.view, {
        title: page.title,
        error: "That's not the right passcode.",
      });
    }

    await page.upgrade(req.user.id);
    res.redirect("/");
  };
}

module.exports = { passcodeForm, checkPasscode };
