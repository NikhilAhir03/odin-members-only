const { Router } = require("express");
const clubController = require("../controllers/clubController");
const { requireLogin } = require("../controllers/helpers");

const clubRouter = Router();

clubRouter.get("/join", requireLogin, clubController.passcodeForm("member"));
clubRouter.post("/join", requireLogin, clubController.checkPasscode("member"));
clubRouter.get("/admin", requireLogin, clubController.passcodeForm("admin"));
clubRouter.post("/admin", requireLogin, clubController.checkPasscode("admin"));

module.exports = clubRouter;
