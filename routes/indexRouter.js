const { Router } = require("express");
const messagesController = require("../controllers/messagesController");
const { requireLogin, requireAdmin } = require("../controllers/helpers");

const indexRouter = Router();

indexRouter.get("/", messagesController.listMessages);
indexRouter.get("/messages/new", requireLogin, messagesController.newMessageForm);
indexRouter.post("/messages/new", requireLogin, messagesController.createMessage);
indexRouter.post("/messages/:id/delete", requireAdmin, messagesController.deleteMessage);

module.exports = indexRouter;
