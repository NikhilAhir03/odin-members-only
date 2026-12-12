const { body, validationResult, matchedData } = require("express-validator");
const db = require("../db/queries");

// Biggest value a PostgreSQL INTEGER column can hold
const MAX_ID = 2147483647;

const validateMessage = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Please give your message a title.")
    .isLength({ max: 100 })
    .withMessage("The title can be at most 100 characters long."),
  body("text")
    .trim()
    .notEmpty()
    .withMessage("Please write a message.")
    .isLength({ max: 2000 })
    .withMessage("A message can be at most 2000 characters long."),
];

async function listMessages(req, res) {
  const messages = await db.getMessages();
  res.render("index", { title: "Messages", messages });
}

function newMessageForm(req, res) {
  res.render("messageForm", { title: "New message", values: {}, errors: [] });
}

const createMessage = [
  validateMessage,
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("messageForm", {
        title: "New message",
        values: req.body,
        errors: errors.array(),
      });
    }

    const { title, text } = matchedData(req);
    await db.createMessage({ title, text, userId: req.user.id });
    res.redirect("/");
  },
];

async function deleteMessage(req, res) {
  const id = Number(req.params.id);

  if (Number.isInteger(id) && id >= 1 && id <= MAX_ID) {
    await db.deleteMessage(id);
  }
  res.redirect("/");
}

module.exports = { listMessages, newMessageForm, createMessage, deleteMessage };
